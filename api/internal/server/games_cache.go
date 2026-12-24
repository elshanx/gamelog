package server

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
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
	cached, err := s.cachedGame(ctx, slug)
	if err != nil || isCurrent(cached) {
		return cached, err
	}
	return share(ctx, s.shared, "game:"+slug, func(ctx context.Context) (db.Game, error) {
		return s.refreshGame(ctx, slug)
	})
}

func (s *Server) cachedGame(ctx context.Context, slug string) (db.Game, error) {
	game, err := s.queries.GetGameBySlug(ctx, slug)
	if errors.Is(err, pgx.ErrNoRows) {
		return db.Game{}, nil
	}
	if err != nil {
		return db.Game{}, fmt.Errorf("get cached game: %w", err)
	}
	return game, nil
}

func isCurrent(game db.Game) bool {
	return game.ID != 0 && (time.Since(game.FetchedAt) < gameCacheTTL || strings.Contains(game.Slug, retiredSlugMark))
}

func (s *Server) refreshGame(ctx context.Context, slug string) (db.Game, error) {
	cached, err := s.cachedGame(ctx, slug)
	if err != nil || isCurrent(cached) {
		return cached, err
	}

	fetched, err := s.igdb.GameBySlug(ctx, slug)
	switch {
	case err == nil:
		saved, err := s.saveGames(ctx, []igdb.Game{fetched})
		if err != nil {
			return db.Game{}, err
		}
		return saved[0], nil
	case cached.ID != 0:
		s.logger.Warn("serving stale game", "slug", slug, "error", err)
		return cached, nil
	case errors.Is(err, igdb.ErrNotFound):
		return db.Game{}, err
	default:
		return db.Game{}, fmt.Errorf("%w: %w", errUpstream, err)
	}
}
