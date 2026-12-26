package server

import (
	"context"
	"fmt"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgtype"
)

func newLogResponse(row db.ListLogsRow) apitypes.Log {
	response := apitypes.Log{
		ID:            row.Log.ID,
		Status:        apitypes.LogStatus(row.Log.Status),
		Review:        row.Log.Review,
		CreatedAt:     row.Log.CreatedAt,
		UpdatedAt:     row.Log.UpdatedAt,
		LikeCount:     row.LikeCount,
		LikedByViewer: row.LikedByViewer,
		User:          newPublicUserResponse(row.User),
		Game:          newGameSummaryResponse(row.Game),
	}
	if row.Log.Rating.Valid {
		response.Rating = &row.Log.Rating.Int16
	}
	if row.Log.ReviewHiddenAt.Valid {
		response.ReviewHidden = true
		if !row.Own {
			response.Review = ""
		}
	}
	if row.Log.PlayedAt.Valid {
		response.PlayedAt = &row.Log.PlayedAt.Time
	}
	return response
}

func newLogResponses(rows []db.ListLogsRow) []apitypes.Log {
	responses := make([]apitypes.Log, len(rows))
	for i, row := range rows {
		responses[i] = newLogResponse(row)
	}
	return responses
}

func pgInt8(value int64) pgtype.Int8 {
	return pgtype.Int8{Int64: value, Valid: true}
}

func findLog(ctx context.Context, queries *db.Queries, userID, gameID int64) (*apitypes.Log, error) {
	rows, err := queries.ListLogs(ctx, db.ListLogsParams{
		ViewerID: pgInt8(userID),
		UserID:   pgInt8(userID),
		GameID:   pgInt8(gameID),
		PageSize: 1,
	})
	if err != nil {
		return nil, fmt.Errorf("find log: %w", err)
	}
	if len(rows) == 0 {
		return nil, nil
	}
	response := newLogResponse(rows[0])
	return &response, nil
}
