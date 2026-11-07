package server

import (
	"context"
	"errors"
	"fmt"
	"math"
	"net/http"
	"strconv"
	"time"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type logResponse struct {
	ID            int64               `json:"id"`
	Status        string              `json:"status"`
	Rating        *int16              `json:"rating"`
	Review        string              `json:"review"`
	CreatedAt     time.Time           `json:"createdAt"`
	UpdatedAt     time.Time           `json:"updatedAt"`
	LikeCount     int64               `json:"likeCount"`
	LikedByViewer bool                `json:"likedByViewer"`
	User          publicUserResponse  `json:"user"`
	Game          gameSummaryResponse `json:"game"`
}

type gameStatsResponse struct {
	AverageRating *float64 `json:"averageRating"`
	RatingCount   int64    `json:"ratingCount"`
	LogCount      int64    `json:"logCount"`
}

func newLogResponse(row db.ListLogsRow) logResponse {
	response := logResponse{
		ID:            row.Log.ID,
		Status:        row.Log.Status,
		Review:        row.Log.Review,
		CreatedAt:     row.Log.CreatedAt,
		UpdatedAt:     row.Log.UpdatedAt,
		LikeCount:     row.LikeCount,
		LikedByViewer: row.LikedByViewer,
		User:          newPublicUserResponse(row.User),
		Game:          newGameSummaryResponse(row.Game),
	}
	if row.Log.Rating.Valid {
		response.Rating = &row.Log.Rating.Int16
	}
	return response
}

func newGameStatsResponse(stats db.GetGameStatsRow) gameStatsResponse {
	response := gameStatsResponse{RatingCount: stats.RatingCount, LogCount: stats.LogCount}
	if stats.RatingCount > 0 {
		average := math.Round(float64(stats.RatingSum)/float64(stats.RatingCount)*10) / 10
		response.AverageRating = &average
	}
	return response
}

func pgInt8(value int64) pgtype.Int8 {
	return pgtype.Int8{Int64: value, Valid: true}
}

func (s *Server) findLog(ctx context.Context, userID, gameID int64) (*logResponse, error) {
	rows, err := s.queries.ListLogs(ctx, db.ListLogsParams{
		ViewerID: pgInt8(userID),
		UserID:   pgInt8(userID),
		GameID:   pgInt8(gameID),
		PageSize: 1,
	})
	if err != nil {
		return nil, fmt.Errorf("find log: %w", err)
	}
	if len(rows) == 0 {
		return nil, nil
	}
	response := newLogResponse(rows[0])
	return &response, nil
}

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

	result := page[logResponse]{Items: make([]logResponse, 0, min(len(rows), pageSize))}
	if len(rows) > pageSize {
		rows = rows[:pageSize]
		last := rows[pageSize-1].Log
		next := cursor{updatedAt: last.UpdatedAt, id: last.ID}.encode()
		result.NextCursor = &next
	}
	for _, row := range rows {
		result.Items = append(result.Items, newLogResponse(row))
	}
	s.writeJSON(w, http.StatusOK, result)
}

func (s *Server) handlePutLog(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req logRequest
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if err := req.validate(); err != nil {
		s.writeError(w, http.StatusBadRequest, "invalid_log", err.Error())
		return
	}

	game, err := s.resolveGame(r.Context(), r.PathValue("slug"))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	params := db.UpsertLogParams{UserID: viewer.ID, GameID: game.ID, Status: req.Status, Review: req.Review}
	if req.Rating != nil {
		params.Rating = pgtype.Int2{Int16: int16(*req.Rating), Valid: true}
	}
	if err := s.queries.UpsertLog(r.Context(), params); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("upsert log: %w", err))
		return
	}

	saved, err := s.findLog(r.Context(), viewer.ID, game.ID)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusOK, saved)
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
	s.writeLogPage(w, r, db.ListLogsParams{GameID: pgInt8(game.ID), ReviewedOnly: true})
}

func (s *Server) handleUserLogs(w http.ResponseWriter, r *http.Request) {
	user, ok := s.findUser(w, r)
	if !ok {
		return
	}
	params := db.ListLogsParams{UserID: pgInt8(user.ID)}
	if status := r.URL.Query().Get("status"); status != "" {
		if !isLogStatus(status) {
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
	s.writeLogPage(w, r, db.ListLogsParams{FollowedBy: pgInt8(viewer.ID)})
}

func (s *Server) handlePutLike(w http.ResponseWriter, r *http.Request) {
	viewer, logID, ok := s.likeTarget(w, r)
	if !ok {
		return
	}
	if err := s.queries.PutLogLike(r.Context(), db.PutLogLikeParams{UserID: viewer.ID, LogID: logID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("put like: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleDeleteLike(w http.ResponseWriter, r *http.Request) {
	viewer, logID, ok := s.likeTarget(w, r)
	if !ok {
		return
	}
	if err := s.queries.DeleteLogLike(r.Context(), db.DeleteLogLikeParams{UserID: viewer.ID, LogID: logID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete like: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) likeTarget(w http.ResponseWriter, r *http.Request) (db.User, int64, bool) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return db.User{}, 0, false
	}
	logID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return db.User{}, 0, false
	}
	exists, err := s.queries.LogExists(r.Context(), logID)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("check log exists: %w", err))
		return db.User{}, 0, false
	}
	if !exists {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return db.User{}, 0, false
	}
	return viewer, logID, true
}
