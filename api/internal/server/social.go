package server

import (
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

type publicUserResponse struct {
	ID          int64     `json:"id"`
	Username    string    `json:"username"`
	DisplayName string    `json:"displayName"`
	Bio         string    `json:"bio"`
	AvatarURL   string    `json:"avatarUrl"`
	CreatedAt   time.Time `json:"createdAt"`
}

type profileResponse struct {
	User           publicUserResponse `json:"user"`
	FollowerCount  int64              `json:"followerCount"`
	FollowingCount int64              `json:"followingCount"`
	LogCount       int64              `json:"logCount"`
	ViewerFollows  bool               `json:"viewerFollows"`
}

func newPublicUserResponse(user db.User) publicUserResponse {
	return publicUserResponse{
		ID:          user.ID,
		Username:    user.Username,
		DisplayName: user.DisplayName,
		Bio:         user.Bio,
		AvatarURL:   user.AvatarUrl,
		CreatedAt:   user.CreatedAt,
	}
}

func (s *Server) findUser(w http.ResponseWriter, r *http.Request) (db.User, bool) {
	user, err := s.queries.GetUserByUsername(r.Context(), r.PathValue("username"))
	if errors.Is(err, pgx.ErrNoRows) {
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
		return db.User{}, false
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get user: %w", err))
		return db.User{}, false
	}
	return user, true
}

func (s *Server) handleGetProfile(w http.ResponseWriter, r *http.Request) {
	params := db.GetProfileParams{Username: r.PathValue("username")}
	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		params.ViewerID = pgInt8(viewer.ID)
	}

	profile, err := s.queries.GetProfile(r.Context(), params)
	if errors.Is(err, pgx.ErrNoRows) {
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get profile: %w", err))
		return
	}
	s.writeJSON(w, http.StatusOK, profileResponse{
		User:           newPublicUserResponse(profile.User),
		FollowerCount:  profile.FollowerCount,
		FollowingCount: profile.FollowingCount,
		LogCount:       profile.LogCount,
		ViewerFollows:  profile.ViewerFollows,
	})
}

func (s *Server) handlePutFollow(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	target, ok := s.findUser(w, r)
	if !ok {
		return
	}
	if target.ID == viewer.ID {
		s.writeError(w, http.StatusBadRequest, "invalid_follow", "you cannot follow yourself")
		return
	}
	if err := s.queries.PutFollow(r.Context(), db.PutFollowParams{FollowerID: viewer.ID, FolloweeID: target.ID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("put follow: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleDeleteFollow(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	target, ok := s.findUser(w, r)
	if !ok {
		return
	}
	if err := s.queries.DeleteFollow(r.Context(), db.DeleteFollowParams{FollowerID: viewer.ID, FolloweeID: target.ID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete follow: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
