package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"sync/atomic"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
)

const listCacheTTL = 6 * time.Hour

type listFetcher func(*igdb.Client, context.Context) ([]igdb.Game, error)

type listSource struct {
	name  string
	ttl   time.Duration
	fetch func(context.Context) ([]igdb.Game, error)
	gate  *atomic.Bool
}

func (s *Server) topList(name string, fetch listFetcher) listSource {
	return listSource{name: name, ttl: listCacheTTL, fetch: func(ctx context.Context) ([]igdb.Game, error) {
		found, err := fetch(s.igdb, ctx)
		if err == nil && len(found) == 0 {
			err = errors.New("empty game list")
		}
		return found, err
	}}
}

var gameLists = map[apitypes.GetGameListParamsList]listFetcher{
	apitypes.Popular:  (*igdb.Client).Popular,
	apitypes.New:      (*igdb.Client).NewReleases,
	apitypes.Upcoming: (*igdb.Client).Upcoming,
}

const maxCatalogPage = 40

func parseCatalogPage(value string) (int, bool) {
	if value == "" {
		return 1, true
	}
	page, err := strconv.Atoi(value)
	return page, err == nil && page >= 1 && page <= maxCatalogPage
}

func allGames(page int) listFetcher {
	return func(client *igdb.Client, ctx context.Context) ([]igdb.Game, error) {
		return client.All(ctx, page)
	}
}

func (s *Server) handleGameList(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("list")
	fetch, ok := gameLists[apitypes.GetGameListParamsList(name)]
	if apitypes.GetGameListParamsList(name) == apitypes.All {
		page, valid := parseCatalogPage(r.URL.Query().Get("page"))
		if !valid {
			s.writeError(w, http.StatusBadRequest, "invalid_page", "page must be 1-40")
			return
		}
		name, fetch, ok = name+":"+strconv.Itoa(page), allGames(page), true
	}
	if !ok {
		s.writeError(w, http.StatusNotFound, "not_found", "list not found")
		return
	}

	games, err := s.listGames(r.Context(), s.topList(name, fetch))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}
	s.writeGameList(w, games)
}

func (s *Server) writeGameList(w http.ResponseWriter, games []db.Game) {
	items := make([]apitypes.GameListItem, len(games))
	for i, game := range games {
		items[i] = newGameListItemResponse(game)
	}
	s.writeJSON(w, http.StatusOK, apitypes.GameList{Games: items})
}

func (s *Server) listGames(ctx context.Context, source listSource) ([]db.Game, error) {
	list, err := s.cachedList(ctx, source.name)
	switch {
	case err != nil:
		return nil, err
	case list.Name == "":
		if list, err = s.sharedListRefresh(ctx, source); err != nil {
			return nil, err
		}
	case !isFresh(list, source.ttl):
		s.refreshListInBackground(source)
	}
	games, err := s.queries.ListGamesByIDs(ctx, list.GameIds)
	if err != nil {
		return nil, fmt.Errorf("list games by id: %w", err)
	}
	return games, nil
}

func (s *Server) cachedList(ctx context.Context, name string) (db.GameList, error) {
	list, err := s.queries.GetGameList(ctx, name)
	if errors.Is(err, pgx.ErrNoRows) {
		return db.GameList{}, nil
	}
	if err != nil {
		return db.GameList{}, fmt.Errorf("get game list: %w", err)
	}
	return list, nil
}

func isFresh(list db.GameList, ttl time.Duration) bool {
	return time.Since(list.FetchedAt) < ttl
}
