package server

import (
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

func (s *Server) requireAdmin(w http.ResponseWriter, r *http.Request) (db.User, bool) {
	user, ok := s.requireUser(w, r)
	if ok && !user.IsAdmin {
		s.writeError(w, http.StatusNotFound, "not_found", "not found")
		return db.User{}, false
	}
	return user, ok
}

func newReportResponse(row db.ListOpenReportsRow) apitypes.Report {
	return apitypes.Report{
		ID:        row.ID,
		Kind:      apitypes.ReportKind(row.Kind),
		Reason:    apitypes.ReportReason(row.Reason),
		Details:   row.Details,
		CreatedAt: row.CreatedAt,
		Reporter:  row.Reporter,
		Target: apitypes.ReportTarget{
			Username:    row.User.Username,
			DisplayName: row.User.DisplayName,
			Bio:         row.User.Bio,
			AvatarURL:   row.User.AvatarUrl,
			Suspended:   row.User.SuspendedAt.Valid,
		},
		Review:       row.Review,
		ReviewHidden: row.ReviewHidden,
		GameName:     row.GameName,
		GameSlug:     row.GameSlug,
	}
}

func (s *Server) handleListReports(w http.ResponseWriter, r *http.Request) {
	if _, ok := s.requireAdmin(w, r); !ok {
		return
	}
	rows, err := s.queries.ListOpenReports(r.Context())
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list reports: %w", err))
		return
	}
	items := make([]apitypes.Report, len(rows))
	for i, row := range rows {
		items[i] = newReportResponse(row)
	}
	s.writeJSON(w, http.StatusOK, apitypes.ReportList{Items: items})
}
