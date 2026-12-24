package server

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const (
	maxSearchQueryLen   = 100
	defaultSearchBudget = 3 * time.Second
)

func (s *Server) handleSearchGames(w http.ResponseWriter, r *http.Request) {
	query := strings.TrimSpace(r.URL.Query().Get("q"))
	if query == "" || utf8.RuneCountInString(query) > maxSearchQueryLen {
		s.writeError(w, http.StatusBadRequest, "invalid_query", "q must be 1-100 characters")
		return
	}

	games, err := s.searchGames(r.Context(), strings.ToLower(strings.Join(strings.Fields(query), " ")))
	if err != nil {
		s.writeGameError(w, r, err)
		return
	}

	summaries := make([]apitypes.GameSummary, len(games))
	for i, game := range games {
		summaries[i] = newGameSummaryResponse(game)
	}
	s.writeJSON(w, http.StatusOK, apitypes.GameSearchResult{Games: summaries})
}

func (s *Server) searchGames(ctx context.Context, query string) ([]db.Game, error) {
	return share(ctx, s.shared, "search:"+query, func(ctx context.Context) ([]db.Game, error) {
		budget, cancel := context.WithTimeout(ctx, s.searchBudget)
		defer cancel()
		found, err := s.igdb.Search(budget, query)
		if err != nil {
			return s.searchStoredGames(ctx, query, fmt.Errorf("%w: %w", errUpstream, err))
		}
		return s.saveGames(ctx, found)
	})
}

func (s *Server) searchStoredGames(ctx context.Context, query string, upstream error) ([]db.Game, error) {
	var letters []string
	for _, r := range query {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			letters = append(letters, string(r))
		}
	}
	games, err := s.queries.SearchStoredGames(ctx, db.SearchStoredGamesParams{Query: query, SlugLetters: strings.Join(letters, "-?")})
	if err != nil {
		return nil, fmt.Errorf("search stored games: %w", err)
	}
	if len(games) == 0 {
		return nil, upstream
	}
	s.logger.Warn("search answered from stored games", "error", upstream)
	return games, nil
}
