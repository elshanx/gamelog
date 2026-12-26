package igdb

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"golang.org/x/sync/semaphore"
	"golang.org/x/time/rate"
)

const (
	DefaultTokenURL = "https://id.twitch.tv/oauth2/token"
	DefaultAPIURL   = "https://api.igdb.com/v4"

	maxResponseBytes  = 4 << 20
	requestTimeout    = 8 * time.Second
	tokenExpiryLeeway = time.Minute

	requestInterval = 260 * time.Millisecond
	maxInFlight     = 8
)

type Client struct {
	clientID     string
	clientSecret string
	tokenURL     string
	apiURL       string
	httpClient   *http.Client
	timeout      time.Duration
	slots        *semaphore.Weighted
	limiter      *rate.Limiter

	tokenLock *semaphore.Weighted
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
		timeout:      requestTimeout,
		slots:        semaphore.NewWeighted(maxInFlight),
		limiter:      rate.NewLimiter(rate.Every(requestInterval), 1),
		tokenLock:    semaphore.NewWeighted(1),
	}
}

func (c *Client) post(ctx context.Context, path, body string) ([]byte, error) {
	ctx, cancel := context.WithTimeout(ctx, c.timeout)
	defer cancel()

	for retried := false; ; retried = true {
		token, err := c.accessToken(ctx)
		if err != nil {
			return nil, err
		}

		status, payload, err := c.do(ctx, token, path, body)
		if err != nil {
			return nil, err
		}
		switch {
		case status == http.StatusUnauthorized && !retried:
			c.invalidate(ctx, token)
		case status != http.StatusOK:
			return nil, fmt.Errorf("igdb request: unexpected status %d", status)
		default:
			return payload, nil
		}
	}
}

func (c *Client) do(ctx context.Context, token, path, body string) (int, []byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.apiURL+path, strings.NewReader(body))
	if err != nil {
		return 0, nil, fmt.Errorf("build igdb request: %w", err)
	}
	req.Header.Set("Client-ID", c.clientID)
	req.Header.Set("Authorization", "Bearer "+token)

	if err := c.slots.Acquire(ctx, 1); err != nil {
		return 0, nil, fmt.Errorf("wait for an igdb slot: %w", err)
	}
	defer c.slots.Release(1)
	if err := c.limiter.Wait(ctx); err != nil {
		return 0, nil, fmt.Errorf("wait for the igdb rate limit: %w", err)
	}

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
