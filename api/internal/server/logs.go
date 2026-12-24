package server

import (
	"context"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgtype"
)

func (s *Server) handlePutLog(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req apitypes.LogInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if err := validateLog(req); err != nil {
		s.writeError(w, http.StatusBadRequest, "invalid_log", err.Error())
		return
	}

	game, err := s.loadGame(r.Context(), r.PathValue("slug"))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	params := db.UpsertLogParams{UserID: viewer.ID, GameID: game.ID, Status: string(req.Status), Review: req.Review}
	if req.Rating != nil {
		params.Rating = pgtype.Int2{Int16: int16(*req.Rating), Valid: true}
	}
	saved, err := s.saveLog(r.Context(), params)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.paintInBackground(game)
	s.writeJSON(w, http.StatusOK, saved)
}

func (s *Server) saveLog(ctx context.Context, params db.UpsertLogParams) (saved *apitypes.Log, err error) {
	err = s.inTx(ctx, func(qtx *db.Queries) error {
		if err := qtx.UpsertLog(ctx, params); err != nil {
			return fmt.Errorf("upsert log: %w", err)
		}
		saved, err = findLog(ctx, qtx, params.UserID, params.GameID)
		return err
	})
	return saved, err
}

func (s *Server) handleDeleteLog(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	deleted, err := s.queries.DeleteLogByGameSlug(r.Context(), db.DeleteLogByGameSlugParams{
		Slug:   r.PathValue("slug"),
		UserID: viewer.ID,
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete log: %w", err))
		return
	}
	if deleted == 0 {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
