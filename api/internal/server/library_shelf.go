package server

import (
	"fmt"
	"net/http"
	"net/url"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgtype"
)

const (
	shelfPageSize = 48
	maxShelfPage  = 10_000
)

func (s *Server) handleGetLibraryShelf(w http.ResponseWriter, r *http.Request) {
	user, ok := s.findVisibleUser(w, r)
	if !ok {
		return
	}
	params, code := shelfParams(apitypes.LogStatus(r.PathValue("status")), r.URL.Query())
	if code != "" {
		s.writeError(w, http.StatusBadRequest, code, "shelf query is invalid")
		return
	}
	params.UserID = pgInt8(user.ID)
	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		params.ViewerID = pgInt8(viewer.ID)
	}

	total, err := s.queries.CountShelf(r.Context(), db.CountShelfParams{
		UserID: user.ID,
		Status: params.Status.String,
		Rating: params.Rating,
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("count shelf: %w", err))
		return
	}
	rows, err := s.queries.ListLogs(r.Context(), params)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("list shelf: %w", err))
		return
	}
	s.writeJSON(w, http.StatusOK, apitypes.LibraryShelf{Items: newLogResponses(rows), Total: total})
}

func shelfParams(status apitypes.LogStatus, query url.Values) (db.ListLogsParams, string) {
	params := db.ListLogsParams{
		Status:     pgtype.Text{String: string(status), Valid: true},
		ByPlayedAt: status == apitypes.Played,
		PageSize:   shelfPageSize,
	}
	if !status.Valid() {
		return params, "invalid_status"
	}
	if sort := query.Get("sort"); sort != "" {
		if !apitypes.GetLibraryShelfParamsSort(sort).Valid() {
			return params, "invalid_sort"
		}
		params.Sort = pgtype.Text{String: sort, Valid: true}
		params.ByPlayedAt = params.ByPlayedAt && sort == "recent"
	}
	if raw := query.Get("rating"); raw != "" {
		rating, err := strconv.Atoi(raw)
		if err != nil || rating < 1 || rating > maxRating {
			return params, "invalid_rating"
		}
		params.Rating = pgtype.Int2{Int16: int16(rating), Valid: true}
	}
	if raw := query.Get("page"); raw != "" {
		page, err := strconv.Atoi(raw)
		if err != nil || page < 1 || page > maxShelfPage {
			return params, "invalid_page"
		}
		params.PageOffset = int32(page-1) * shelfPageSize
	}
	return params, ""
}
