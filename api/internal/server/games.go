package server

import (
	"errors"
	"fmt"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/igdb"
)

const maxSearchQueryLen = 100

func (s *Server) handleSearchGames(w http.ResponseWriter, r *http.Request) {
	query := strings.TrimSpace(r.URL.Query().Get("q"))
	if query == "" || utf8.RuneCountInString(query) > maxSearchQueryLen {
		s.writeError(w, http.StatusBadRequest, "invalid_query", "q must be 1-100 characters")
		return
	}

	found, err := s.igdb.Search(r.Context(), query)
	if err != nil {
		s.writeUpstreamError(w, r, err)
		return
	}
	saved, err := s.saveGames(r.Context(), found)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}

	summaries := make([]apitypes.GameSummary, len(saved))
	for i, game := range saved {
		summaries[i] = newGameSummaryResponse(game)
	}
	s.writeJSON(w, http.StatusOK, apitypes.GameSearchResult{Games: summaries})
}

func (s *Server) handleGetGame(w http.ResponseWriter, r *http.Request) {
	game, err := s.resolveGame(r.Context(), r.PathValue("slug"))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	stats, err := s.queries.GetGameStats(r.Context(), game.ID)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get game stats: %w", err))
		return
	}
	response := newGameResponse(game)
	response.Stats = newGameStatsResponse(stats)

	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		response.ViewerLog, err = s.findLog(r.Context(), viewer.ID, game.ID)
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
