package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"runtime/debug"
	"strings"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

const (
	resetTTL         = time.Hour
	resetSendTimeout = 15 * time.Second
)

func (s *Server) handleRequestPasswordReset(w http.ResponseWriter, r *http.Request) {
	var req apitypes.PasswordResetRequest
	if !s.decodeJSON(w, r, &req) {
		return
	}
	email := strings.TrimSpace(req.Email)
	if !isEmail(email) || !isText(email) {
		s.writeError(w, http.StatusBadRequest, "validation_error", "email is invalid")
		return
	}
	if s.sendReset == nil {
		s.writeError(w, http.StatusServiceUnavailable, "reset_unavailable", "password reset is not available right now")
		return
	}
	if !s.resetRequests.Allow() {
		s.writeRateLimited(w, time.Second)
		return
	}
	s.inBackground(resetSendTimeout, func(ctx context.Context) error { return s.mailPasswordReset(ctx, email) })
	w.WriteHeader(http.StatusAccepted)
}

func (s *Server) inBackground(timeout time.Duration, work func(context.Context) error) {
	s.shared.running.Go(func() {
		defer func() {
			if recovered := recover(); recovered != nil {
				s.logger.Error("panic", "value", recovered, "stack", string(debug.Stack()))
			}
		}()
		ctx, cancel := context.WithTimeout(s.shared.ctx, timeout)
		defer cancel()
		if err := work(ctx); err != nil {
			s.logger.Error("background work", "error", err)
		}
	})
}

func (s *Server) mailPasswordReset(ctx context.Context, email string) error {
	user, err := s.queries.GetUserByEmail(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return fmt.Errorf("get user by email: %w", err)
	}
	token, tokenHash, err := auth.NewToken()
	if err != nil {
		return err
	}
	issued, err := s.queries.IssuePasswordReset(ctx, db.IssuePasswordResetParams{
		UserID:    user.ID,
		TokenHash: tokenHash,
		ExpiresAt: time.Now().Add(resetTTL),
	})
	if err != nil {
		return fmt.Errorf("issue password reset: %w", err)
	}
	if issued == 0 {
		return nil
	}
	link := s.cfg.AllowedOrigin + "/reset-password#token=" + token
	if err := s.sendReset(ctx, user.Email, link); err != nil {
		return errors.Join(fmt.Errorf("send password reset: %w", err), s.queries.DeletePasswordReset(s.shared.ctx, user.ID))
	}
	return nil
}
