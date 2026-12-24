package server

import (
	"context"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgtype"
)

const libraryShelfCap = 200

func (s *Server) handleGetLibrary(w http.ResponseWriter, r *http.Request) {
	user, ok := s.findUser(w, r)
	if !ok {
		return
	}
	params := db.ListLogsParams{UserID: pgInt8(user.ID), PageSize: libraryShelfCap}
	if viewer, ok := auth.UserFromContext(r.Context()); ok {
		params.ViewerID = pgInt8(viewer.ID)
	}

	stats, err := s.queries.GetLibraryStats(r.Context(), user.ID)
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get library stats: %w", err))
		return
	}
	library := apitypes.Library{
		Played:        apitypes.LibraryShelf{Total: stats.PlayedCount},
		Playing:       apitypes.LibraryShelf{Total: stats.PlayingCount},
		Backlog:       apitypes.LibraryShelf{Total: stats.BacklogCount},
		AverageRating: averageRating(stats.RatingSum, stats.RatingCount),
	}
	for status, shelf := range map[apitypes.LogStatus]*apitypes.LibraryShelf{
		apitypes.Played:  &library.Played,
		apitypes.Playing: &library.Playing,
		apitypes.Backlog: &library.Backlog,
	} {
		if shelf.Items, err = s.listShelf(r.Context(), params, status); err != nil {
			s.writeInternalError(w, r, err)
			return
		}
	}
	s.writeJSON(w, http.StatusOK, library)
}

func (s *Server) listShelf(ctx context.Context, params db.ListLogsParams, status apitypes.LogStatus) ([]apitypes.Log, error) {
	params.Status = pgtype.Text{String: string(status), Valid: true}
	params.ByPlayedAt = status == apitypes.Played
	rows, err := s.queries.ListLogs(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("list %s shelf: %w", status, err)
	}
	return newLogResponses(rows), nil
}
