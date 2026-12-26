package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
)

const listCacheTTL = 6 * time.Hour

type listFetcher func(*igdb.Client, context.Context) ([]igdb.Game, error)

var gameLists = map[apitypes.GetGameListParamsList]listFetcher{
	apitypes.Popular:  (*igdb.Client).Popular,
	apitypes.New:      (*igdb.Client).NewReleases,
	apitypes.Upcoming: (*igdb.Client).Upcoming,
}

func (s *Server) handleGameList(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("list")
	fetch, ok := gameLists[apitypes.GetGameListParamsList(name)]
	if !ok {
		s.writeError(w, http.StatusNotFound, "not_found", "list not found")
		return
	}

	games, err := s.listGames(r.Context(), name, fetch)
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	items := make([]apitypes.GameListItem, len(games))
	for i, game := range games {
		items[i] = newGameListItemResponse(game)
	}
	s.writeJSON(w, http.StatusOK, apitypes.GameList{Games: items})
}

func (s *Server) listGames(ctx context.Context, name string, fetch listFetcher) ([]db.Game, error) {
	list, err := s.cachedList(ctx, name)
	switch {
	case err != nil:
		return nil, err
	case list.Name == "":
		if list, err = s.sharedListRefresh(ctx, name, fetch); err != nil {
			return nil, err
		}
	case !isFresh(list):
		s.refreshListInBackground(name, fetch)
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

func isFresh(list db.GameList) bool {
	return time.Since(list.FetchedAt) < listCacheTTL
}
