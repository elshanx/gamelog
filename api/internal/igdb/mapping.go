package igdb

import (
	"cmp"
	"slices"
	"time"
)

type apiGame struct {
	ID               int64  `json:"id"`
	Name             string `json:"name"`
	Slug             string `json:"slug"`
	Summary          string `json:"summary"`
	FirstReleaseDate *int64 `json:"first_release_date"`
	Cover            *struct {
		ImageID string `json:"image_id"`
	} `json:"cover"`
	Genres      []namedItem       `json:"genres"`
	Platforms   []namedItem       `json:"platforms"`
	Artworks    []apiImage        `json:"artworks"`
	Screenshots []apiImage        `json:"screenshots"`
	Companies   []involvedCompany `json:"involved_companies"`

	ReleaseDates []apiReleaseDate `json:"release_dates"`
}

type namedItem struct {
	Name string `json:"name"`
}

type involvedCompany struct {
	ID        int64     `json:"id"`
	Developer bool      `json:"developer"`
	Company   namedItem `json:"company"`
}

func (g apiGame) toGame() Game {
	game := Game{
		ID:         g.ID,
		Slug:       g.Slug,
		Name:       g.Name,
		Summary:    g.Summary,
		Genres:     names(g.Genres),
		Platforms:  names(g.Platforms),
		ArtworkURL: chooseArtwork(g.Artworks, g.Screenshots),
		Developer:  developer(g.Companies),
	}
	if g.Cover != nil && g.Cover.ImageID != "" {
		game.CoverURL = coverURLPrefix + g.Cover.ImageID + ".jpg"
	}
	if g.FirstReleaseDate != nil {
		releaseDate := time.Unix(*g.FirstReleaseDate, 0).UTC()
		game.ReleaseDate = &releaseDate
		game.ReleasePrecision = releasePrecision(*g.FirstReleaseDate, g.ReleaseDates)
	}
	return game
}

func names(items []namedItem) []string {
	result := make([]string, len(items))
	for i, item := range items {
		result[i] = item.Name
	}
	return result
}

func developer(companies []involvedCompany) string {
	slices.SortFunc(companies, func(a, b involvedCompany) int { return cmp.Compare(a.ID, b.ID) })
	for _, c := range companies {
		if c.Developer && c.Company.Name != "" {
			return c.Company.Name
		}
	}
	return ""
}
