package server

import (
	"context"
	"fmt"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const paintTimeout = 5 * time.Second

func (s *Server) paintGame(ctx context.Context, game db.Game) *apitypes.Theme {
	images := game.ArtworkUrl + " " + game.CoverUrl
	if images == " " || s.paintFailures.blocked(images) {
		return nil
	}
	key := fmt.Sprintf("theme:%d %s", game.ID, images)
	painted, err := share(ctx, s.shared, key, func(ctx context.Context) (*apitypes.Theme, error) {
		return s.paintAndStore(ctx, game, images), nil
	})
	if err != nil {
		s.logger.Warn("game theme unavailable", "slug", game.Slug, "error", err)
	}
	return painted
}

func (s *Server) paintAndStore(ctx context.Context, game db.Game, images string) *apitypes.Theme {
	if current, err := s.cachedGame(ctx, game.Slug); err == nil && current.ID == game.ID && current.Theme != nil {
		return current.Theme
	}
	if s.paintFailures.blocked(images) {
		return nil
	}

	paintCtx, cancel := context.WithTimeout(ctx, paintTimeout)
	defer cancel()
	painted, err := s.painter.Paint(paintCtx, game.ArtworkUrl, game.CoverUrl)
	if err != nil {
		if ctx.Err() == nil {
			s.paintFailures.record(images)
		}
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

func (s *Server) paintInBackground(games ...db.Game) {
	for _, game := range games {
		if game.Theme == nil {
			s.shared.running.Go(func() { s.paintGame(s.shared.ctx, game) })
		}
	}
}
