package server

import (
	"context"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const spotlightPerPlayer = 3

func (s *Server) handleFeedSpotlight(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	rows, err := s.listSpotlight(r.Context(), viewer.ID)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusOK, apitypes.LogSpotlight{Items: newLogResponses(rows)})
}

func (s *Server) listSpotlight(ctx context.Context, viewerID int64) ([]db.ListLogsRow, error) {
	ids, err := s.queries.ListSpotlightLogIDs(ctx, db.ListSpotlightLogIDsParams{
		FollowerID: viewerID,
		PerPlayer:  spotlightPerPlayer,
		PageSize:   pageSize,
	})
	if err != nil {
		return nil, fmt.Errorf("list spotlight logs: %w", err)
	}
	if len(ids) == 0 {
		return nil, nil
	}
	rows, err := s.queries.ListLogs(ctx, db.ListLogsParams{ViewerID: pgInt8(viewerID), Ids: ids, PageSize: pageSize})
	if err != nil {
		return nil, fmt.Errorf("list logs: %w", err)
	}
	return rows, nil
}
