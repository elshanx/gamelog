package server

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

var errUpstream = errors.New("game data source unavailable")

const gameCacheTTL = 7 * 24 * time.Hour

func (s *Server) resolveGame(ctx context.Context, slug string) (db.Game, error) {
	game, err := s.loadGame(ctx, slug)
	if err != nil {
		return db.Game{}, err
	}
	if game.Theme == nil {
		game.Theme = s.paintGame(ctx, game)
	}
	return game, nil
}

func (s *Server) loadGame(ctx context.Context, slug string) (db.Game, error) {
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

func (s *Server) paintGame(ctx context.Context, game db.Game) *apitypes.Theme {
	if game.ArtworkUrl == "" && game.CoverUrl == "" {
		return nil
	}
	painted, err := s.painter.Paint(ctx, game.ArtworkUrl, game.CoverUrl)
	if err != nil {
		s.logger.Warn("game theme unavailable", "slug", game.Slug, "error", err)
		return nil
	}
	if err := s.queries.SetGameTheme(ctx, db.SetGameThemeParams{
		Theme:      &painted,
		ID:         game.ID,
		ArtworkUrl: game.ArtworkUrl,
		CoverUrl:   game.CoverUrl,
	}); err != nil {
		s.logger.Warn("game theme not saved", "slug", game.Slug, "error", err)
	}
	return &painted
}

func (s *Server) saveGames(ctx context.Context, games []igdb.Game) ([]db.Game, error) {
	params := make([]db.UpsertGameParams, len(games))
	for i, game := range games {
		params[i] = db.UpsertGameParams{
			ID:         game.ID,
			Slug:       game.Slug,
			Name:       game.Name,
			Summary:    game.Summary,
			CoverUrl:   game.CoverURL,
			Genres:     game.Genres,
			Platforms:  game.Platforms,
			ArtworkUrl: game.ArtworkURL,
			Developer:  game.Developer,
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
