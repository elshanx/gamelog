package server

import (
	"cmp"
	"context"
	"fmt"
	"net/http"
	"slices"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
)

func (s *Server) similarList(id int64) listSource {
	return listSource{
		name: "similar:" + strconv.FormatInt(id, 10),
		ttl:  gameCacheTTL,
		fetch: func(ctx context.Context) ([]igdb.Game, error) {
			return s.igdb.Similar(ctx, id)
		},
		gate: &s.refreshing,
	}
}

func (s *Server) handleSimilarGames(w http.ResponseWriter, r *http.Request) {
	game, err := s.loadGame(r.Context(), r.PathValue("slug"))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}
	games, err := s.listGames(r.Context(), s.similarList(game.ID))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}
	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		if err := s.sortPlayedLast(r.Context(), viewer.ID, games); err != nil {
			s.writeInternalError(w, r, err)
			return
		}
	}
	s.writeGameList(w, games)
}

func (s *Server) sortPlayedLast(ctx context.Context, userID int64, games []db.Game) error {
	params := db.ListLogStatusesParams{UserID: userID, Slugs: make([]string, len(games))}
	for i, game := range games {
		params.Slugs[i] = game.Slug
	}
	rows, err := s.queries.ListLogStatuses(ctx, params)
	if err != nil {
		return fmt.Errorf("list log statuses: %w", err)
	}
	played := make(map[string]int, len(rows))
	for _, row := range rows {
		if apitypes.LogStatus(row.Status) != apitypes.Backlog {
			played[row.Slug] = 1
		}
	}
	slices.SortStableFunc(games, func(a, b db.Game) int { return cmp.Compare(played[a.Slug], played[b.Slug]) })
	return nil
}
