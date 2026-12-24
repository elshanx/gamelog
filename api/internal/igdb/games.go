package igdb

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"
)

const (
	searchLimit    = 20
	coverURLPrefix = "https://images.igdb.com/igdb/image/upload/t_cover_big/"
	mainGameFilter = "game_type = (0,4,8,9,10) & version_parent = null"
	gameFields     = "fields name,slug,summary,cover.image_id,first_release_date,genres.name,platforms.name," +
		"artworks.image_id,artworks.width,artworks.height,artworks.alpha_channel,artworks.artwork_type," +
		"screenshots.image_id,screenshots.width,screenshots.height," +
		"involved_companies.developer,involved_companies.company.name;"
)

var ErrNotFound = errors.New("igdb: game not found")

var queryEscaper = strings.NewReplacer(`\`, `\\`, `"`, `\"`)

type Game struct {
	ID          int64
	Slug        string
	Name        string
	Summary     string
	CoverURL    string
	ArtworkURL  string
	Developer   string
	ReleaseDate *time.Time
	Genres      []string
	Platforms   []string
}

func (c *Client) Search(ctx context.Context, query string) ([]Game, error) {
	body := fmt.Sprintf(`search "%s"; %s where %s; limit %d;`, escape(query), gameFields, mainGameFilter, searchLimit)
	return c.queryGames(ctx, body)
}

func (c *Client) GameBySlug(ctx context.Context, slug string) (Game, error) {
	body := fmt.Sprintf(`%s where slug = "%s" & %s; limit 1;`, gameFields, escape(slug), mainGameFilter)
	games, err := c.queryGames(ctx, body)
	if err != nil {
		return Game{}, err
	}
	if len(games) == 0 {
		return Game{}, ErrNotFound
	}
	return games[0], nil
}

func escape(value string) string {
	return queryEscaper.Replace(value)
}

func (c *Client) queryGames(ctx context.Context, body string) ([]Game, error) {
	payload, err := c.post(ctx, body)
	if err != nil {
		return nil, err
	}

	var raw []apiGame
	if err := json.Unmarshal(payload, &raw); err != nil {
		return nil, fmt.Errorf("decode igdb response: %w", err)
	}
	games := make([]Game, len(raw))
	for i, g := range raw {
		games[i] = g.toGame()
	}
	return games, nil
}
