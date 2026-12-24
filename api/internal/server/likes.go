package server

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/db"
)

func (s *Server) handlePutLike(w http.ResponseWriter, r *http.Request) {
	viewer, logID, ok := s.likeTarget(w, r)
	if !ok {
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
