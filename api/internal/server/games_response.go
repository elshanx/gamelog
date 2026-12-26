package server

import (
	"math"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const dateLayout = "2006-01-02"

func newGameSummaryResponse(game db.Game) apitypes.GameSummary {
	summary := apitypes.GameSummary{
		ID:         game.ID,
		Slug:       game.Slug,
		Name:       game.Name,
		CoverURL:   game.CoverUrl,
		ArtworkURL: game.ArtworkUrl,
		Theme:      game.Theme,
	}
	if game.ReleaseDate.Valid {
		year := game.ReleaseDate.Time.Year()
		summary.ReleaseYear = &year
	}
	return summary
}

func newGameResponse(game db.Game) apitypes.Game {
	response := apitypes.Game{
		ID:         game.ID,
		Slug:       game.Slug,
		Name:       game.Name,
		Summary:    game.Summary,
		CoverURL:   game.CoverUrl,
		Genres:     game.Genres,
		Platforms:  game.Platforms,
		ArtworkURL: game.ArtworkUrl,
		Developer:  game.Developer,
		Theme:      game.Theme,
	}
	response.ReleaseDate = formatReleaseDate(game)
	response.ReleasePrecision = releasePrecision(game)
	return response
}

func formatReleaseDate(game db.Game) *string {
	if !game.ReleaseDate.Valid {
		return nil
	}
	releaseDate := game.ReleaseDate.Time.Format(dateLayout)
	return &releaseDate
}

func releasePrecision(game db.Game) *apitypes.ReleasePrecision {
	if !game.ReleaseDate.Valid || game.ReleasePrecision == "" {
		return nil
	}
	precision := apitypes.ReleasePrecision(game.ReleasePrecision)
	return &precision
}

func newGameListItemResponse(game db.Game) apitypes.GameListItem {
	summary := newGameSummaryResponse(game)
	return apitypes.GameListItem{
		ID:               summary.ID,
		Slug:             summary.Slug,
		Name:             summary.Name,
		CoverURL:         summary.CoverURL,
		ArtworkURL:       summary.ArtworkURL,
		Theme:            summary.Theme,
		ReleaseYear:      summary.ReleaseYear,
		ReleaseDate:      formatReleaseDate(game),
		ReleasePrecision: releasePrecision(game),
	}
}

func newGameStatsResponse(counts []db.ListRatingCountsRow) apitypes.GameStats {
	stats := apitypes.GameStats{Ratings: make([]int64, maxRating)}
	var sum int64
	for _, row := range counts {
		stats.LogCount += row.LogCount
		if row.Rating.Valid {
			stats.Ratings[row.Rating.Int16-1] = row.LogCount
			stats.RatingCount += row.LogCount
			sum += int64(row.Rating.Int16) * row.LogCount
		}
	}
	stats.AverageRating = averageRating(sum, stats.RatingCount)
	return stats
}

func averageRating(sum, count int64) *float64 {
	if count == 0 {
		return nil
	}
	average := math.Round(float64(sum)/float64(count)*10) / 10
	return &average
}
