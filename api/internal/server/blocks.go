package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
)

var (
	errBlocksViewer = errors.New("viewer is blocked")
	errViewerBlocks = errors.New("viewer blocks the player")
)

func (s *Server) blockState(ctx context.Context, viewerID, userID int64) (db.GetBlockStateRow, error) {
	state, err := s.queries.GetBlockState(ctx, db.GetBlockStateParams{ViewerID: viewerID, UserID: userID})
	if err != nil {
		return state, fmt.Errorf("get block state: %w", err)
	}
	return state, nil
}

func (s *Server) findVisibleUser(w http.ResponseWriter, r *http.Request) (db.User, bool) {
	user, ok := s.findUser(w, r)
	viewer, signedIn := auth.UserFromContext(r.Context())
	if !ok || !signedIn {
		return user, ok
	}
	state, err := s.blockState(r.Context(), viewer.ID, user.ID)
	if err != nil {
		s.writeInternalError(w, r, err)
		return db.User{}, false
	}
	if state.ViewerBlocks || state.BlocksViewer {
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
		return db.User{}, false
	}
	return user, true
}

func lockPair(ctx context.Context, qtx *db.Queries, first, second int64) error {
	for _, id := range []int64{min(first, second), max(first, second)} {
		if err := qtx.LockUser(ctx, id); err != nil {
			return fmt.Errorf("lock user: %w", err)
		}
	}
	return nil
}

func (s *Server) handlePutBlock(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	target, ok := s.findUser(w, r)
	if !ok {
		return
	}
	if target.ID == viewer.ID {
		s.writeError(w, http.StatusBadRequest, "invalid_block", "you cannot block yourself")
		return
	}
	err := s.inTx(r.Context(), func(qtx *db.Queries) error {
		if err := lockPair(r.Context(), qtx, viewer.ID, target.ID); err != nil {
			return err
		}
		if err := qtx.PutBlock(r.Context(), db.PutBlockParams{BlockerID: viewer.ID, BlockedID: target.ID}); err != nil {
			return fmt.Errorf("put block: %w", err)
		}
		return qtx.DeleteFollowsBetween(r.Context(), db.DeleteFollowsBetweenParams{FirstID: viewer.ID, SecondID: target.ID})
	})
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleDeleteBlock(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	target, ok := s.findUser(w, r)
	if !ok {
		return
	}
	if err := s.queries.DeleteBlock(r.Context(), db.DeleteBlockParams{BlockerID: viewer.ID, BlockedID: target.ID}); err != nil {
		s.writeInternalError(w, r, fmt.Errorf("delete block: %w", err))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleListBlocks(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	rows, err := s.queries.ListBlockedUsers(r.Context(), viewer.ID)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list blocks: %w", err))
		return
	}
	items := make([]apitypes.PublicUser, len(rows))
	for i, row := range rows {
		items[i] = newPublicUserResponse(row.User)
	}
	s.writeJSON(w, http.StatusOK, apitypes.BlockedUsers{Items: items})
}
