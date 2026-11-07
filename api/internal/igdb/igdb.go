package igdb

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

const (
	DefaultTokenURL = "https://id.twitch.tv/oauth2/token"
	DefaultAPIURL   = "https://api.igdb.com/v4"

	searchLimit       = 20
	maxResponseBytes  = 4 << 20
	requestTimeout    = 10 * time.Second
	tokenExpiryLeeway = time.Minute
	coverURLPrefix    = "https://images.igdb.com/igdb/image/upload/t_cover_big/"
	gameFields        = "fields name,slug,summary,cover.image_id,first_release_date,genres.name,platforms.name;"
	mainGameFilter    = "game_type = (0,8,9) & version_parent = null"
)

var ErrNotFound = errors.New("igdb: game not found")

var queryEscaper = strings.NewReplacer(`\`, `\\`, `"`, `\"`)

type Game struct {
	ID          int64
	Slug        string
	Name        string
	Summary     string
	CoverURL    string
	ReleaseDate *time.Time
	Genres      []string
	Platforms   []string
}

type Client struct {
	clientID     string
	clientSecret string
	tokenURL     string
	apiURL       string
	httpClient   *http.Client

	mu        sync.Mutex
	token     string
	expiresAt time.Time
}

func NewClient(clientID, clientSecret, tokenURL, apiURL string) *Client {
	return &Client{
		clientID:     clientID,
		clientSecret: clientSecret,
		tokenURL:     tokenURL,
		apiURL:       apiURL,
		httpClient:   &http.Client{Timeout: requestTimeout},
	}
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

type apiGame struct {
	ID               int64  `json:"id"`
	Name             string `json:"name"`
	Slug             string `json:"slug"`
	Summary          string `json:"summary"`
	FirstReleaseDate *int64 `json:"first_release_date"`
	Cover            *struct {
		ImageID string `json:"image_id"`
	} `json:"cover"`
	Genres    []namedItem `json:"genres"`
	Platforms []namedItem `json:"platforms"`
}

type namedItem struct {
	Name string `json:"name"`
}

func (g apiGame) toGame() Game {
	game := Game{
		ID:        g.ID,
		Slug:      g.Slug,
		Name:      g.Name,
		Summary:   g.Summary,
		Genres:    names(g.Genres),
		Platforms: names(g.Platforms),
	}
	if g.Cover != nil && g.Cover.ImageID != "" {
		game.CoverURL = coverURLPrefix + g.Cover.ImageID + ".jpg"
	}
	if g.FirstReleaseDate != nil {
		releaseDate := time.Unix(*g.FirstReleaseDate, 0).UTC()
		game.ReleaseDate = &releaseDate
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

func (c *Client) post(ctx context.Context, body string) ([]byte, error) {
	for retried := false; ; retried = true {
		token, err := c.accessToken(ctx)
		if err != nil {
			return nil, err
		}

		status, payload, err := c.do(ctx, token, body)
		if err != nil {
			return nil, err
		}
		switch {
		case status == http.StatusUnauthorized && !retried:
			c.invalidate(token)
		case status != http.StatusOK:
			return nil, fmt.Errorf("igdb request: unexpected status %d", status)
		default:
			return payload, nil
		}
	}
}

func (c *Client) do(ctx context.Context, token, body string) (int, []byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.apiURL+"/games", strings.NewReader(body))
	if err != nil {
		return 0, nil, fmt.Errorf("build igdb request: %w", err)
	}
	req.Header.Set("Client-ID", c.clientID)
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return 0, nil, fmt.Errorf("igdb request: %w", err)
	}
	defer resp.Body.Close()

	payload, err := io.ReadAll(io.LimitReader(resp.Body, maxResponseBytes))
	if err != nil {
		return 0, nil, fmt.Errorf("read igdb response: %w", err)
	}
	return resp.StatusCode, payload, nil
}

func (c *Client) accessToken(ctx context.Context) (string, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	if c.token != "" && time.Now().Before(c.expiresAt) {
		return c.token, nil
	}

	form := url.Values{
		"client_id":     {c.clientID},
		"client_secret": {c.clientSecret},
		"grant_type":    {"client_credentials"},
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.tokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		return "", fmt.Errorf("build token request: %w", err)
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("token request: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("token request: unexpected status %d", resp.StatusCode)
	}

	var granted struct {
		AccessToken string `json:"access_token"`
		ExpiresIn   int64  `json:"expires_in"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&granted); err != nil {
		return "", fmt.Errorf("decode token response: %w", err)
	}
	if granted.AccessToken == "" {
		return "", errors.New("token response has no access token")
	}

	c.token = granted.AccessToken
	c.expiresAt = time.Now().Add(time.Duration(granted.ExpiresIn)*time.Second - tokenExpiryLeeway)
	return c.token, nil
}

func (c *Client) invalidate(token string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.token == token {
		c.token = ""
	}
}
