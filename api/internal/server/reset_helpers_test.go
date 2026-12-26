package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

const password = "correct-horse-battery"

type mailbox struct {
	srv   *Server
	mu    sync.Mutex
	links []string
}

func newResetApp(t *testing.T) (*httptest.Server, *mailbox) {
	t.Helper()
	ts, srv := startTestApp(t, nil)
	box := &mailbox{srv: srv}
	srv.sendReset = func(_ context.Context, _, link string) error {
		box.mu.Lock()
		defer box.mu.Unlock()
		box.links = append(box.links, link)
		return nil
	}
	return ts, box
}

func requestReset(t *testing.T, ts *httptest.Server, email string) *http.Response {
	t.Helper()
	return send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/password-reset", apitypes.PasswordResetRequest{Email: email})
}

func (m *mailbox) tokens(t *testing.T) []string {
	t.Helper()
	m.srv.shared.running.Wait()
	m.mu.Lock()
	defer m.mu.Unlock()
	tokens := make([]string, len(m.links))
	for i, link := range m.links {
		token, found := strings.CutPrefix(link, "http://localhost:3000/reset-password#token=")
		if !found {
			t.Fatalf("link = %q", link)
		}
		tokens[i] = token
	}
	return tokens
}

func issueToken(t *testing.T, ts *httptest.Server, box *mailbox, email string) string {
	t.Helper()
	expectStatus(t, requestReset(t, ts, email), http.StatusAccepted)
	tokens := box.tokens(t)
	if len(tokens) == 0 {
		t.Fatal("no reset link sent")
	}
	return tokens[len(tokens)-1]
}

func confirmReset(t *testing.T, ts *httptest.Server, token, newPassword string) *http.Response {
	t.Helper()
	body := apitypes.PasswordResetInput{Token: token, Password: newPassword}
	return send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/password-reset/confirm", body)
}

func loginStatus(t *testing.T, ts *httptest.Server, login, secret string) int {
	t.Helper()
	return send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: login, Password: secret}).StatusCode
}

func meStatus(t *testing.T, ts *httptest.Server, client *http.Client) int {
	t.Helper()
	return send(t, client, http.MethodGet, ts.URL+"/v1/me", nil).StatusCode
}

func secondSession(t *testing.T, ts *httptest.Server, login string) *http.Client {
	t.Helper()
	client := newClient(t)
	expectStatus(t, send(t, client, http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: login, Password: password}), http.StatusOK)
	return client
}
