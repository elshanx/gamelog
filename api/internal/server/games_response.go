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
	if game.ReleaseDate.Valid {
		releaseDate := game.ReleaseDate.Time.Format(dateLayout)
		response.ReleaseDate = &releaseDate
	}
	return response
}

func newGameStatsResponse(stats db.GetGameStatsRow) apitypes.GameStats {
	return apitypes.GameStats{
		AverageRating: averageRating(stats.RatingSum, stats.RatingCount),
		RatingCount:   stats.RatingCount,
		LogCount:      stats.LogCount,
	}
}

func averageRating(sum, count int64) *float64 {
	if count == 0 {
		return nil
	}
	average := math.Round(float64(sum)/float64(count)*10) / 10
	return &average
}
