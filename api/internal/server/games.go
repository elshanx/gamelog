package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

var errUpstream = errors.New("game data source unavailable")

const (
	maxSearchQueryLen = 100
	gameCacheTTL      = 7 * 24 * time.Hour
	dateLayout        = "2006-01-02"
)

type gameSummaryResponse struct {
	ID          int64  `json:"id"`
	Slug        string `json:"slug"`
	Name        string `json:"name"`
	CoverURL    string `json:"coverUrl"`
	ReleaseYear *int   `json:"releaseYear"`
}

type searchGamesResponse struct {
	Games []gameSummaryResponse `json:"games"`
}

type gameResponse struct {
	ID          int64             `json:"id"`
	Slug        string            `json:"slug"`
	Name        string            `json:"name"`
	Summary     string            `json:"summary"`
	CoverURL    string            `json:"coverUrl"`
	ReleaseDate *string           `json:"releaseDate"`
	Genres      []string          `json:"genres"`
	Platforms   []string          `json:"platforms"`
	Stats       gameStatsResponse `json:"stats"`
	ViewerLog   *logResponse      `json:"viewerLog"`
}

func newGameSummaryResponse(game db.Game) gameSummaryResponse {
	summary := gameSummaryResponse{
		ID:       game.ID,
		Slug:     game.Slug,
		Name:     game.Name,
		CoverURL: game.CoverUrl,
	}
	if game.ReleaseDate.Valid {
		year := game.ReleaseDate.Time.Year()
		summary.ReleaseYear = &year
	}
	return summary
}

func newGameResponse(game db.Game) gameResponse {
	response := gameResponse{
		ID:        game.ID,
		Slug:      game.Slug,
		Name:      game.Name,
		Summary:   game.Summary,
		CoverURL:  game.CoverUrl,
		Genres:    game.Genres,
		Platforms: game.Platforms,
	}
	if game.ReleaseDate.Valid {
		releaseDate := game.ReleaseDate.Time.Format(dateLayout)
		response.ReleaseDate = &releaseDate
	}
	return response
}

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

	summaries := make([]gameSummaryResponse, len(saved))
	for i, game := range saved {
		summaries[i] = newGameSummaryResponse(game)
	}
	s.writeJSON(w, http.StatusOK, searchGamesResponse{Games: summaries})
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

func (s *Server) resolveGame(ctx context.Context, slug string) (db.Game, error) {
	cached, err := s.queries.GetGameBySlug(ctx, slug)
	hasCached := err == nil
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return db.Game{}, fmt.Errorf("get cached game: %w", err)
	}
	if hasCached && time.Since(cached.FetchedAt) < gameCacheTTL {
		return cached, nil
	}

	fetched, err := s.igdb.GameBySlug(ctx, slug)
	switch {
	case err == nil:
		saved, err := s.saveGames(ctx, []igdb.Game{fetched})
		if err != nil {
			return db.Game{}, err
		}
		return saved[0], nil
	case hasCached:
		s.logger.Warn("serving stale game", "slug", slug, "error", err)
		return cached, nil
	case errors.Is(err, igdb.ErrNotFound):
		return db.Game{}, err
	default:
		return db.Game{}, fmt.Errorf("%w: %w", errUpstream, err)
	}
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

func (s *Server) saveGames(ctx context.Context, games []igdb.Game) ([]db.Game, error) {
	params := make([]db.UpsertGameParams, len(games))
	for i, game := range games {
		params[i] = db.UpsertGameParams{
			ID:        game.ID,
			Slug:      game.Slug,
			Name:      game.Name,
			Summary:   game.Summary,
			CoverUrl:  game.CoverURL,
			Genres:    game.Genres,
			Platforms: game.Platforms,
		}
		if game.ReleaseDate != nil {
			params[i].ReleaseDate = pgtype.Date{Time: *game.ReleaseDate, Valid: true}
		}
	}

	saved := make([]db.Game, 0, len(games))
	var saveErr error
	s.queries.UpsertGame(ctx, params).QueryRow(func(_ int, game db.Game, err error) {
		if err != nil {
			saveErr = errors.Join(saveErr, err)
			return
		}
		saved = append(saved, game)
	})
	if saveErr != nil {
		return nil, fmt.Errorf("upsert games: %w", saveErr)
	}
	return saved, nil
}
