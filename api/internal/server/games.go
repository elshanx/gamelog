package server

import (
	"errors"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/igdb"
)

func (s *Server) handleGetGame(w http.ResponseWriter, r *http.Request) {
	game, err := s.resolveGame(r.Context(), r.PathValue("slug"))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	counts, err := s.queries.ListRatingCounts(r.Context(), game.ID)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list rating counts: %w", err))
		return
	}
	response := newGameResponse(game)
	response.Stats = newGameStatsResponse(counts)

	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		response.ViewerLog, err = findLog(r.Context(), s.queries, viewer.ID, game.ID)
		if err != nil {
			s.writeInternalError(w, r, err)
			return
		}
	}
	s.writeJSON(w, http.StatusOK, response)
}

func (s *Server) writeGameError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, igdb.ErrNotFound):
		s.writeError(w, http.StatusNotFound, "not_found", "game not found")
	case errors.Is(err, errUpstream):
		s.writeUpstreamError(w, r, err)
	default:
		s.writeInternalError(w, r, err)
	}
}

func (s *Server) writeUpstreamError(w http.ResponseWriter, r *http.Request, err error) {
	s.logger.Error("upstream error", "method", r.Method, "path", r.URL.Path, "error", err)
	s.writeError(w, http.StatusBadGateway, "upstream_unavailable", "game data source is unavailable")
}
