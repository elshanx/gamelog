package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

var (
	errInvalidToken = errors.New("reset token is invalid or expired")
	errBusy         = errors.New("too many password resets at once")
)

func (s *Server) handleResetPassword(w http.ResponseWriter, r *http.Request) {
	var req apitypes.PasswordResetInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if err := validatePassword("password", req.Password); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}

	err := s.resetPassword(r.Context(), auth.HashToken(req.Token), req.Password)
	if errors.Is(err, errBusy) {
		s.writeRateLimited(w, time.Second)
		return
	}
	if errors.Is(err, errInvalidToken) {
		s.writeError(w, http.StatusBadRequest, "invalid_token", "this link is invalid or has expired, request a new one")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) resetPassword(ctx context.Context, tokenHash []byte, password string) error {
	userID, err := s.queries.GetPasswordResetUser(ctx, tokenHash)
	if errors.Is(err, pgx.ErrNoRows) {
		return errInvalidToken
	}
	if err != nil {
		return fmt.Errorf("find password reset: %w", err)
	}
	if !s.resetAttempts.Allow() {
		return errBusy
	}
	passwordHash, err := auth.HashPassword(ctx, password)
	if err != nil {
		return err
	}
	return s.inTx(ctx, func(qtx *db.Queries) error {
		if err := qtx.LockUser(ctx, userID); err != nil {
			return fmt.Errorf("lock user: %w", err)
		}
		used, err := qtx.ConsumePasswordReset(ctx, tokenHash)
		if err != nil {
			return fmt.Errorf("use password reset: %w", err)
		}
		if used == 0 {
			return errInvalidToken
		}
		if err := qtx.SetPassword(ctx, db.SetPasswordParams{ID: userID, PasswordHash: passwordHash}); err != nil {
			return fmt.Errorf("set password: %w", err)
		}
		if err := qtx.DeleteUserSessions(ctx, userID); err != nil {
			return fmt.Errorf("end sessions: %w", err)
		}
		return nil
	})
}
