package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
)

var errWrongPassword = errors.New("current password is wrong")

func (s *Server) writeWrongPassword(w http.ResponseWriter) {
	s.writeError(w, http.StatusForbidden, "wrong_password", errWrongPassword.Error())
}

func (s *Server) confirmPassword(w http.ResponseWriter, r *http.Request, user db.User, password string) bool {
	if password == "" || len(password) > maxPasswordLen {
		s.writeWrongPassword(w)
		return false
	}
	key := strconv.FormatInt(user.ID, 10)
	if wait := s.confirms.Attempt(key); wait > 0 {
		s.writeRateLimited(w, wait)
		return false
	}
	matches, err := auth.VerifyPassword(r.Context(), password, user.PasswordHash)
	if err != nil {
		s.writeInternalError(w, r, err)
		return false
	}
	if !matches {
		s.writeWrongPassword(w)
		return false
	}
	s.confirms.Reset(key)
	return true
}

func (s *Server) handleChangePassword(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req apitypes.PasswordChangeInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if err := validatePassword("new password", req.NewPassword); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}
	if !s.confirmPassword(w, r, user, req.CurrentPassword) {
		return
	}

	err := s.changePassword(r.Context(), w, user, req.NewPassword)
	if errors.Is(err, errWrongPassword) {
		s.writeWrongPassword(w)
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(user))
}

func (s *Server) changePassword(ctx context.Context, w http.ResponseWriter, user db.User, password string) error {
	passwordHash, err := auth.HashPassword(ctx, password)
	if err != nil {
		return err
	}
	return s.inTx(ctx, func(qtx *db.Queries) error {
		params := db.ReplacePasswordParams{ID: user.ID, OldHash: user.PasswordHash, NewHash: passwordHash}
		replaced, err := qtx.ReplacePassword(ctx, params)
		if err != nil {
			return fmt.Errorf("replace password: %w", err)
		}
		if replaced == 0 {
			return errWrongPassword
		}
		if err := qtx.DeleteUserSessions(ctx, user.ID); err != nil {
			return fmt.Errorf("end sessions: %w", err)
		}
		if err := qtx.DeletePasswordReset(ctx, user.ID); err != nil {
			return fmt.Errorf("delete password reset: %w", err)
		}
		user.PasswordHash = passwordHash
		return s.sessions.Start(ctx, qtx, w, user)
	})
}

func (s *Server) handleDeleteAccount(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req apitypes.DeleteAccountInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if !s.confirmPassword(w, r, user, req.Password) {
		return
	}
	deleted, err := s.queries.DeleteUser(r.Context(), db.DeleteUserParams{ID: user.ID, PasswordHash: user.PasswordHash})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete user: %w", err))
		return
	}
	if deleted == 0 {
		s.writeWrongPassword(w)
		return
	}
	s.sessions.Clear(w)
	w.WriteHeader(http.StatusNoContent)
}
