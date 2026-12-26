package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"slices"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

var (
	errCannotSuspend = errors.New("admins cannot be suspended")
	errNotAReview    = errors.New("only a review report can hide a review")
)

func (s *Server) handleResolveReport(w http.ResponseWriter, r *http.Request) {
	admin, ok := s.requireAdmin(w, r)
	if !ok {
		return
	}
	var req apitypes.ReportResolution
	if !s.decodeJSON(w, r, &req) {
		return
	}
	invalid := func(action apitypes.ModerationAction) bool { return !action.Valid() }
	if req.Actions == nil || slices.ContainsFunc(req.Actions, invalid) {
		s.writeError(w, http.StatusBadRequest, "validation_error", "actions must list known actions")
		return
	}
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		s.writeError(w, http.StatusNotFound, "not_found", "report not found")
		return
	}

	switch err := s.resolveReport(r.Context(), id, admin.ID, req.Actions); {
	case errors.Is(err, pgx.ErrNoRows):
		s.writeError(w, http.StatusNotFound, "not_found", "report not found")
	case errors.Is(err, errCannotSuspend):
		s.writeError(w, http.StatusForbidden, "cannot_suspend", err.Error())
	case errors.Is(err, errNotAReview):
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
	case err != nil:
		s.writeInternalError(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *Server) resolveReport(ctx context.Context, id, adminID int64, actions []apitypes.ModerationAction) error {
	return s.inTx(ctx, func(qtx *db.Queries) error {
		report, err := qtx.LockOpenReport(ctx, id)
		if err != nil {
			return fmt.Errorf("lock report: %w", err)
		}
		for _, action := range actions {
			if err := moderate(ctx, qtx, report, action); err != nil {
				return fmt.Errorf("%s: %w", action, err)
			}
		}
		return qtx.ResolveReports(ctx, db.ResolveReportsParams{
			ResolvedBy:   pgInt8(adminID),
			Kind:         report.Kind,
			TargetUserID: report.TargetUserID,
			LogID:        report.LogID,
		})
	})
}

func moderate(ctx context.Context, qtx *db.Queries, report db.Report, action apitypes.ModerationAction) error {
	userID := report.TargetUserID
	switch action {
	case apitypes.HideReview:
		if !report.LogID.Valid {
			return errNotAReview
		}
		return qtx.HideReview(ctx, report.LogID.Int64)
	case apitypes.RemoveBio:
		return qtx.ClearBio(ctx, userID)
	case apitypes.RemovePhoto:
		if _, err := qtx.SetAvatarURL(ctx, db.SetAvatarURLParams{ID: userID}); err != nil {
			return err
		}
		return qtx.DeleteAvatar(ctx, userID)
	default:
		return suspend(ctx, qtx, userID)
	}
}

func suspend(ctx context.Context, qtx *db.Queries, userID int64) error {
	suspended, err := qtx.SuspendUser(ctx, userID)
	if err != nil {
		return err
	}
	if suspended == 0 {
		return errCannotSuspend
	}
	return qtx.DeleteUserSessions(ctx, userID)
}
