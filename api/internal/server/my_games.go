package server

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const (
	myGamesPageSize = 48
	maxStatusSlugs  = 48
)

func (s *Server) handleListMyGames(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	query := strings.ToLower(strings.Join(strings.Fields(r.URL.Query().Get("q")), " "))
	if utf8.RuneCountInString(query) > maxSearchQueryLen {
		s.writeError(w, http.StatusBadRequest, "invalid_query", "q must be at most 100 characters")
		return
	}
	page := 1
	if raw := r.URL.Query().Get("page"); raw != "" {
		var err error
		if page, err = strconv.Atoi(raw); err != nil || page < 1 || page > maxShelfPage {
			s.writeError(w, http.StatusBadRequest, "invalid_page", "page is invalid")
			return
		}
	}
	rows, err := s.queries.ListLoggedGames(r.Context(), db.ListLoggedGamesParams{
		UserID:     user.ID,
		Query:      query,
		SlugQuery:  slugQuery(query),
		PageSize:   myGamesPageSize,
		PageOffset: int32(page-1) * myGamesPageSize,
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list logged games: %w", err))
		return
	}
	result := apitypes.GamePage{Games: make([]apitypes.GameSummary, len(rows))}
	for i, row := range rows {
		result.Games[i], result.Total = newGameSummaryResponse(row.Game), row.Total
	}
	s.writeJSON(w, http.StatusOK, result)
}

func slugQuery(query string) string {
	return strings.Join(strings.FieldsFunc(query, func(r rune) bool { return !unicode.IsLetter(r) && !unicode.IsDigit(r) }), "-")
}

func (s *Server) handleListMyStatuses(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	slugs := r.URL.Query()["slug"]
	if len(slugs) == 0 || len(slugs) > maxStatusSlugs {
		s.writeError(w, http.StatusBadRequest, "invalid_query", "give 1 to 48 slugs")
		return
	}
	rows, err := s.queries.ListLogStatuses(r.Context(), db.ListLogStatusesParams{UserID: user.ID, Slugs: slugs})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list log statuses: %w", err))
		return
	}
	statuses := make(map[string]apitypes.LogStatus, len(rows))
	for _, row := range rows {
		statuses[row.Slug] = apitypes.LogStatus(row.Status)
	}
	s.writeJSON(w, http.StatusOK, apitypes.LogStatuses{Statuses: statuses})
}
