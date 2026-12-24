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
)

const (
	invalidFavourites        = "invalid_favourites"
	defaultFavouritesTimeout = 15 * time.Second
)

func (s *Server) handlePutFavourites(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req apitypes.FavouritesInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if err := validateFavourites(req); err != nil {
		s.writeError(w, http.StatusBadRequest, invalidFavourites, err.Error())
		return
	}

	resolveCtx, cancel := context.WithTimeout(r.Context(), s.favouritesTimeout)
	defer cancel()
	games := make([]db.Game, len(req.Slugs))
	gameIDs := make([]int64, len(req.Slugs))
	for i, slug := range req.Slugs {
		game, err := s.loadGame(resolveCtx, slug)
		if errors.Is(err, igdb.ErrNotFound) {
			s.writeError(w, http.StatusBadRequest, invalidFavourites, "unknown game: "+slug)
			return
		}
		if err != nil {
			s.writeGameError(w, r, err)
			return
		}
		games[i], gameIDs[i] = game, game.ID
	}

	if err := s.replaceFavourites(r.Context(), viewer.ID, gameIDs); err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.paintInBackground(games...)
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) replaceFavourites(ctx context.Context, userID int64, gameIDs []int64) error {
	return s.inTx(ctx, func(qtx *db.Queries) error {
		if err := qtx.LockGames(ctx); err != nil {
			return fmt.Errorf("lock games: %w", err)
		}
		if err := qtx.LockUser(ctx, userID); err != nil {
			return fmt.Errorf("lock user: %w", err)
		}
		if err := qtx.DeleteFavourites(ctx, userID); err != nil {
			return fmt.Errorf("delete favourites: %w", err)
		}
		for i, gameID := range gameIDs {
			params := db.InsertFavouriteParams{UserID: userID, Position: int16(i + 1), GameID: gameID}
			if err := qtx.InsertFavourite(ctx, params); err != nil {
				return fmt.Errorf("insert favourite: %w", err)
			}
		}
		return nil
	})
}

func (s *Server) listFavourites(ctx context.Context, userID int64) ([]apitypes.GameSummary, error) {
	rows, err := s.queries.ListFavourites(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("list favourites: %w", err)
	}
	favourites := make([]apitypes.GameSummary, len(rows))
	for i, row := range rows {
		favourites[i] = newGameSummaryResponse(row.Game)
	}
	return favourites, nil
}
