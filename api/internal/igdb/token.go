package igdb

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"
)

func (c *Client) accessToken(ctx context.Context) (string, error) {
	if err := c.tokenLock.Acquire(ctx, 1); err != nil {
		return "", fmt.Errorf("wait for the access token: %w", err)
	}
	defer c.tokenLock.Release(1)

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

func (c *Client) invalidate(ctx context.Context, token string) {
	if c.tokenLock.Acquire(ctx, 1) != nil {
		return
	}
	defer c.tokenLock.Release(1)
	if c.token == token {
		c.token = ""
	}
}
