package igdb

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"
)

const (
	DefaultTokenURL = "https://id.twitch.tv/oauth2/token"
	DefaultAPIURL   = "https://api.igdb.com/v4"

	maxResponseBytes  = 4 << 20
	requestTimeout    = 10 * time.Second
	tokenExpiryLeeway = time.Minute
)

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
