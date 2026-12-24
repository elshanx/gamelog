package server

import (
	"errors"
	"fmt"
	"net/http"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

func (s *Server) handlePutLike(w http.ResponseWriter, r *http.Request) {
	viewer, logID, ownerID, ok := s.likeTarget(w, r)
	if !ok {
		return
	}
	if ownerID == viewer.ID {
		s.writeError(w, http.StatusForbidden, "own_log", "you cannot GG your own log")
		return
	}
	err := s.queries.PutLogLike(r.Context(), db.PutLogLikeParams{UserID: viewer.ID, LogID: logID})
	if hasPgCode(err, foreignKeyViolation) {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("put like: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleDeleteLike(w http.ResponseWriter, r *http.Request) {
	viewer, logID, _, ok := s.likeTarget(w, r)
	if !ok {
		return
	}
	if err := s.queries.DeleteLogLike(r.Context(), db.DeleteLogLikeParams{UserID: viewer.ID, LogID: logID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete like: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) likeTarget(w http.ResponseWriter, r *http.Request) (viewer db.User, logID, ownerID int64, ok bool) {
	viewer, ok = s.requireUser(w, r)
	if !ok {
		return viewer, 0, 0, false
	}
	logID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return viewer, 0, 0, false
	}
	ownerID, err = s.queries.GetLogOwner(r.Context(), logID)
	if errors.Is(err, pgx.ErrNoRows) {
		s.writeError(w, http.StatusNotFound, "not_found", "log not found")
		return viewer, 0, 0, false
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get log owner: %w", err))
		return viewer, 0, 0, false
	}
	return viewer, logID, ownerID, true
}
