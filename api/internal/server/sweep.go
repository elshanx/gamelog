package server

import (
	"context"
	"time"
)

const sessionSweepInterval = time.Hour

func (s *Server) SweepExpired(ctx context.Context) {
	ticker := time.NewTicker(sessionSweepInterval)
	defer ticker.Stop()
	for {
		if err := s.queries.DeleteExpiredSessions(ctx); err != nil && ctx.Err() == nil {
			s.logger.Error("delete expired sessions", "error", err)
		}
		if err := s.queries.DeleteExpiredPasswordResets(ctx); err != nil && ctx.Err() == nil {
			s.logger.Error("delete expired password resets", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
