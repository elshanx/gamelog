package server

import (
	"errors"
	"net/http"
	"strings"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

func newSelfResponse(user db.User) apitypes.User {
	return apitypes.User{
		ID:          user.ID,
		Username:    user.Username,
		Email:       user.Email,
		IsAdmin:     user.IsAdmin,
		DisplayName: user.DisplayName,
		Bio:         user.Bio,
		AvatarURL:   user.AvatarUrl,
		CreatedAt:   user.CreatedAt,
	}
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	if err := s.pool.Ping(r.Context()); err != nil {
		s.logger.Error("health check", "error", err)
		s.writeError(w, http.StatusServiceUnavailable, "unavailable", "database unavailable")
		return
	}
	s.writeJSON(w, http.StatusOK, apitypes.Health{Status: "ok"})
}

func (s *Server) handleSignup(w http.ResponseWriter, r *http.Request) {
	var req apitypes.SignupInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	req.Username = strings.ToLower(strings.TrimSpace(req.Username))
	req.Email = strings.TrimSpace(req.Email)
	if err := validateSignup(req); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}
	if !s.signups.Allow() {
		s.writeRateLimited(w, signupRetry)
		return
	}

	passwordHash, err := auth.HashPassword(r.Context(), req.Password)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}

	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	defer tx.Rollback(r.Context())
	qtx := s.queries.WithTx(tx)

	user, err := qtx.CreateUser(r.Context(), db.CreateUserParams{
		Username:     req.Username,
		Email:        req.Email,
		PasswordHash: passwordHash,
		DisplayName:  req.Username,
	})
	if hasPgCode(err, uniqueViolation) {
		s.writeError(w, http.StatusConflict, "already_exists", "username or email is already taken")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}

	if err := s.sessions.Start(r.Context(), qtx, w, user); err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	if err := tx.Commit(r.Context()); err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusCreated, newSelfResponse(user))
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	var req apitypes.LoginInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	req.Login = strings.TrimSpace(req.Login)
	if err := validateLogin(req); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}

	if wait := s.logins.Attempt(req.Login); wait > 0 {
		s.writeRateLimited(w, wait)
		return
	}

	user, err := s.queries.GetUserByLogin(r.Context(), req.Login)
	found := err == nil
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		s.writeInternalError(w, r, err)
		return
	}

	hash := s.dummyHash
	if found {
		hash = user.PasswordHash
	}
	matches, err := auth.VerifyPassword(r.Context(), req.Password, hash)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	if !found || !matches {
		s.writeError(w, http.StatusUnauthorized, "invalid_credentials", "invalid login or password")
		return
	}
	s.logins.Reset(req.Login)
	if user.SuspendedAt.Valid {
		s.writeError(w, http.StatusForbidden, "account_suspended", "this account is suspended")
		return
	}

	err = s.sessions.Start(r.Context(), s.queries, w, user)
	if errors.Is(err, auth.ErrStaleCredentials) {
		s.writeError(w, http.StatusUnauthorized, "invalid_credentials", "invalid login or password")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(user))
}

func (s *Server) handleLogout(w http.ResponseWriter, r *http.Request) {
	if err := s.sessions.End(r.Context(), w, r); err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(user))
}
