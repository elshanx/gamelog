package server

import (
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

const maxReportDetailsLen = 500

func (s *Server) readReport(w http.ResponseWriter, r *http.Request) (db.CreateReportParams, bool) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return db.CreateReportParams{}, false
	}
	var req apitypes.ReportInput
	if !s.decodeJSON(w, r, &req) {
		return db.CreateReportParams{}, false
	}
	details := ""
	if req.Details != nil {
		details = strings.TrimSpace(*req.Details)
	}
	if err := validateReport(req.Reason, details); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return db.CreateReportParams{}, false
	}
	if wait := s.reports.Attempt(strconv.FormatInt(viewer.ID, 10)); wait > 0 {
		s.writeRateLimited(w, wait)
		return db.CreateReportParams{}, false
	}
	return db.CreateReportParams{ReporterID: viewer.ID, Reason: string(req.Reason), Details: details}, true
}

func validateReport(reason apitypes.ReportReason, details string) error {
	switch {
	case !reason.Valid():
		return errors.New("reason must be spam, harassment, hate, sexual or other")
	case utf8.RuneCountInString(details) > maxReportDetailsLen:
		return errors.New("details must be at most 500 characters")
	case hasControl(details, newlinesAndTabs):
		return errors.New("details contain control characters")
	}
	return nil
}

func (s *Server) handleReportUser(w http.ResponseWriter, r *http.Request) {
	params, ok := s.readReport(w, r)
	if !ok {
		return
	}
	target, ok := s.findUser(w, r)
	if !ok {
		return
	}
	state, err := s.blockState(r.Context(), params.ReporterID, target.ID)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	if state.BlocksViewer && !state.ViewerBlocks {
		s.writeError(w, http.StatusNotFound, "not_found", "user not found")
		return
	}
	params.Kind, params.TargetUserID = string(apitypes.ReportKindProfile), target.ID
	s.saveReport(w, r, params)
}

func (s *Server) handleReportReview(w http.ResponseWriter, r *http.Request) {
	params, ok := s.readReport(w, r)
	if !ok {
		return
	}
	logID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		s.writeError(w, http.StatusNotFound, "not_found", "review not found")
		return
	}
	target, err := s.queries.GetLogTarget(r.Context(), logID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		s.writeInternalError(w, r, fmt.Errorf("get log: %w", err))
		return
	}
	state, stateErr := s.blockState(r.Context(), params.ReporterID, target.UserID)
	if stateErr != nil {
		s.writeInternalError(w, r, stateErr)
		return
	}
	hidden := target.SuspendedAt.Valid || target.ReviewHiddenAt.Valid || state.ViewerBlocks || state.BlocksViewer
	if err != nil || hidden || target.Review == "" {
		s.writeError(w, http.StatusNotFound, "not_found", "review not found")
		return
	}
	params.Kind, params.TargetUserID, params.LogID = string(apitypes.ReportKindReview), target.UserID, pgInt8(logID)
	s.saveReport(w, r, params)
}

func (s *Server) saveReport(w http.ResponseWriter, r *http.Request, params db.CreateReportParams) {
	if params.TargetUserID == params.ReporterID {
		s.writeError(w, http.StatusBadRequest, "validation_error", "you cannot report yourself")
		return
	}
	created, err := s.queries.CreateReport(r.Context(), params)
	switch {
	case hasPgCode(err, foreignKeyViolation):
		s.writeError(w, http.StatusNotFound, "not_found", "nothing left to report")
	case err != nil:
		s.writeInternalError(w, r, fmt.Errorf("create report: %w", err))
	case created == 0:
		s.writeError(w, http.StatusConflict, "already_reported", "you already reported this and it is waiting for review")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}
