package server

import (
	"errors"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

func (s *Server) writeLogPage(w http.ResponseWriter, r *http.Request, params db.ListLogsParams) {
	if encoded := r.URL.Query().Get("cursor"); encoded != "" {
		c, err := decodeCursor(encoded)
		if err != nil {
			s.writeError(w, http.StatusBadRequest, "invalid_cursor", "cursor is invalid")
			return
		}
		params.CursorUpdatedAt = pgtype.Timestamptz{Time: c.updatedAt, Valid: true}
		params.CursorID = pgInt8(c.id)
	}
	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		params.ViewerID = pgInt8(viewer.ID)
	}
	params.PageSize = pageSize + 1

	rows, err := s.queries.ListLogs(r.Context(), params)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list logs: %w", err))
		return
	}

	var result apitypes.LogPage
	if len(rows) > pageSize {
		rows = rows[:pageSize]
		last := rows[pageSize-1].Log
		next := cursor{updatedAt: last.UpdatedAt, id: last.ID}.encode()
		result.NextCursor = &next
	}
	result.Items = newLogResponses(rows)
	s.writeJSON(w, http.StatusOK, result)
}

func (s *Server) handleGameLogs(w http.ResponseWriter, r *http.Request) {
	game, err := s.queries.GetGameBySlug(r.Context(), r.PathValue("slug"))
	if errors.Is(err, pgx.ErrNoRows) {
		s.writeError(w, http.StatusNotFound, "not_found", "game not found")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get game: %w", err))
		return
	}
	params := db.ListLogsParams{GameID: pgInt8(game.ID), ReviewedOnly: true}
	if r.URL.Query().Get("following") == "true" {
		viewer, ok := s.requireUser(w, r)
		if !ok {
			return
		}
		params.FollowedBy = pgInt8(viewer.ID)
	}
	s.writeLogPage(w, r, params)
}

func (s *Server) handleUserLogs(w http.ResponseWriter, r *http.Request) {
	user, ok := s.findVisibleUser(w, r)
	if !ok {
		return
	}
	params := db.ListLogsParams{UserID: pgInt8(user.ID)}
	if status := r.URL.Query().Get("status"); status != "" {
		if !apitypes.LogStatus(status).Valid() {
			s.writeError(w, http.StatusBadRequest, "invalid_status", "status must be played, playing or backlog")
			return
		}
		params.Status = pgtype.Text{String: status, Valid: true}
	}
	s.writeLogPage(w, r, params)
}

func (s *Server) handleFeed(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	params := db.ListLogsParams{FollowedBy: pgInt8(viewer.ID)}
	if r.URL.Query().Get("scope") == "everyone" {
		params = db.ListLogsParams{}
	}
	s.writeLogPage(w, r, params)
}
