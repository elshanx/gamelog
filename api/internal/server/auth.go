package server

import (
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
)

const uniqueViolation = "23505"

type selfResponse struct {
	ID          int64     `json:"id"`
	Username    string    `json:"username"`
	Email       string    `json:"email"`
	DisplayName string    `json:"displayName"`
	Bio         string    `json:"bio"`
	AvatarURL   string    `json:"avatarUrl"`
	CreatedAt   time.Time `json:"createdAt"`
}

func newSelfResponse(user db.User) selfResponse {
	return selfResponse{
		ID:          user.ID,
		Username:    user.Username,
		Email:       user.Email,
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
	s.writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (s *Server) handleSignup(w http.ResponseWriter, r *http.Request) {
	var req signupRequest
	if !s.decodeJSON(w, r, &req) {
		return
	}
	req.Username = strings.ToLower(strings.TrimSpace(req.Username))
	req.Email = strings.TrimSpace(req.Email)
	if err := req.validate(); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}

	passwordHash, err := auth.HashPassword(req.Password)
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
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == uniqueViolation {
		s.writeError(w, http.StatusConflict, "already_exists", "username or email is already taken")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}

	if err := s.sessions.Start(r.Context(), qtx, w, user.ID); err != nil {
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
	var req loginRequest
	if !s.decodeJSON(w, r, &req) {
		return
	}
	req.Login = strings.TrimSpace(req.Login)
	if err := req.validate(); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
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
	matches, err := auth.VerifyPassword(req.Password, hash)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	if !found || !matches {
		s.writeError(w, http.StatusUnauthorized, "invalid_credentials", "invalid login or password")
		return
	}

	if err := s.sessions.Start(r.Context(), s.queries, w, user.ID); err != nil {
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

func (s *Server) handlePatchMe(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req updateProfileRequest
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if req.DisplayName != nil {
		trimmed := strings.TrimSpace(*req.DisplayName)
		req.DisplayName = &trimmed
	}
	if err := req.validate(); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}

	updated, err := s.queries.UpdateUserProfile(r.Context(), db.UpdateUserProfileParams{
		ID:          user.ID,
		DisplayName: optionalText(req.DisplayName),
		Bio:         optionalText(req.Bio),
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("update profile: %w", err))
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(updated))
}

func optionalText(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}
