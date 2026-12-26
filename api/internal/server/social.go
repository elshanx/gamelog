package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

func newPublicUserResponse(user db.User) apitypes.PublicUser {
	return apitypes.PublicUser{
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
	if errors.Is(err, pgx.ErrNoRows) || (err == nil && profile.BlocksViewer && !profile.ViewerBlocks) {
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get profile: %w", err))
		return
	}
	response := apitypes.Profile{
		User:         newPublicUserResponse(profile.User),
		ViewerBlocks: profile.ViewerBlocks,
		Favourites:   []apitypes.GameSummary{},
	}
	if !profile.ViewerBlocks {
		if response.Favourites, err = s.listFavourites(r.Context(), profile.User.ID); err != nil {
			s.writeInternalError(w, r, err)
			return
		}
		response.FollowerCount = profile.FollowerCount
		response.FollowingCount = profile.FollowingCount
		response.LogCount = profile.LogCount
		response.PlayedCount = profile.PlayedCount
		response.PlayingCount = profile.PlayingCount
		response.BacklogCount = profile.BacklogCount
		response.ViewerFollows = profile.ViewerFollows
	}
	s.writeJSON(w, http.StatusOK, response)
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
	switch err := s.follow(r.Context(), viewer.ID, target.ID); {
	case errors.Is(err, errBlocksViewer):
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
	case errors.Is(err, errViewerBlocks):
		s.writeError(w, http.StatusForbidden, "blocked", "unblock this player to follow them")
	case err != nil:
		s.writeInternalError(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *Server) follow(ctx context.Context, viewerID, targetID int64) error {
	return s.inTx(ctx, func(qtx *db.Queries) error {
		if err := lockPair(ctx, qtx, viewerID, targetID); err != nil {
			return err
		}
		state, err := qtx.GetBlockState(ctx, db.GetBlockStateParams{ViewerID: viewerID, UserID: targetID})
		if err != nil {
			return fmt.Errorf("get block state: %w", err)
		}
		if state.ViewerBlocks {
			return errViewerBlocks
		}
		if state.BlocksViewer {
			return errBlocksViewer
		}
		if err := qtx.PutFollow(ctx, db.PutFollowParams{FollowerID: viewerID, FolloweeID: targetID}); err != nil {
			return fmt.Errorf("put follow: %w", err)
		}
		return nil
	})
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
