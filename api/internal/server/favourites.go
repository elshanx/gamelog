package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
)

const invalidFavourites = "invalid_favourites"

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

	gameIDs := make([]int64, len(req.Slugs))
	for i, slug := range req.Slugs {
		game, err := s.resolveGame(r.Context(), slug)
		if errors.Is(err, igdb.ErrNotFound) {
			s.writeError(w, http.StatusBadRequest, invalidFavourites, "unknown game: "+slug)
			return
		}
		if err != nil {
			s.writeGameError(w, r, err)
			return
		}
		gameIDs[i] = game.ID
	}

	if err := s.replaceFavourites(r.Context(), viewer.ID, gameIDs); err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) replaceFavourites(ctx context.Context, userID int64, gameIDs []int64) error {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin favourites: %w", err)
	}
	defer tx.Rollback(ctx)
	qtx := s.queries.WithTx(tx)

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
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit favourites: %w", err)
	}
	return nil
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
