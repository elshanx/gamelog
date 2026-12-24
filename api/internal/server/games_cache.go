package server

import (
	"context"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"time"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5"
)

var errUpstream = errors.New("game data source unavailable")

const gameCacheTTL = 7 * 24 * time.Hour

var igdbSlug = regexp.MustCompile(`^[a-z0-9_-]+$`)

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
	switch {
	case err != nil || isCurrent(cached):
		return cached, err
	case cached.ID != 0:
		s.refreshInBackground(slug)
		return cached, nil
	}
	return s.sharedRefresh(ctx, slug)
}

func (s *Server) refreshInBackground(slug string) {
	if s.refreshFailures.blocked(slug) || !s.refreshing.CompareAndSwap(false, true) {
		return
	}
	s.shared.running.Go(func() {
		defer s.refreshing.Store(false)
		if _, err := s.sharedRefresh(s.shared.ctx, slug); err != nil {
			s.logger.Warn("game not refreshed", "slug", slug, "error", err)
		}
	})
}

func (s *Server) sharedRefresh(ctx context.Context, slug string) (db.Game, error) {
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
	if err != nil || isCurrent(cached) || cached.ID != 0 && s.refreshFailures.blocked(slug) {
		return cached, err
	}

	fetched, err := s.fetchGame(ctx, slug)
	if err == nil || cached.ID == 0 {
		return fetched, err
	}
	if ctx.Err() == nil {
		s.refreshFailures.record(slug)
	}
	s.logger.Warn("serving stale game", "slug", slug, "error", err)
	return cached, nil
}

func (s *Server) fetchGame(ctx context.Context, slug string) (db.Game, error) {
	if !igdbSlug.MatchString(slug) {
		return db.Game{}, igdb.ErrNotFound
	}
	fetched, err := s.igdb.GameBySlug(ctx, slug)
	switch {
	case errors.Is(err, igdb.ErrNotFound):
		return db.Game{}, err
	case err != nil:
		return db.Game{}, fmt.Errorf("%w: %w", errUpstream, err)
	}
	saved, err := s.saveGames(ctx, []igdb.Game{fetched})
	if err != nil {
		return db.Game{}, err
	}
	return saved[0], nil
}
