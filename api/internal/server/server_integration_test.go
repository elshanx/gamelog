package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/config"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgxpool"
)

func newTestServer(t *testing.T) *httptest.Server {
	t.Helper()
	ts, _ := newTestApp(t, igdb.NewClient("", "", "", ""))
	return ts
}

func newTestApp(t *testing.T, igdbClient *igdb.Client) (*httptest.Server, *pgxpool.Pool) {
	t.Helper()

	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}

	ctx := context.Background()
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		t.Fatalf("open pool: %v", err)
	}
	t.Cleanup(pool.Close)

	if err := db.Migrate(ctx, pool); err != nil {
		t.Fatalf("migrate: %v", err)
	}

	srv, err := New(config.Config{AllowedOrigin: "http://localhost:3000"}, pool, igdbClient, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Fatalf("new server: %v", err)
	}
	ts := httptest.NewServer(srv.Handler())
	t.Cleanup(ts.Close)
	return ts, pool
}

func newClient(t *testing.T) *http.Client {
	t.Helper()
	jar, err := cookiejar.New(nil)
	if err != nil {
		t.Fatal(err)
	}
	return &http.Client{Jar: jar}
}

func send(t *testing.T, client *http.Client, method, url string, body any) *http.Response {
	t.Helper()

	var payload io.Reader
	if body != nil {
		encoded, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		payload = bytes.NewReader(encoded)
	}
	req, err := http.NewRequest(method, url, payload)
	if err != nil {
		t.Fatal(err)
	}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, url, err)
	}
	t.Cleanup(func() { resp.Body.Close() })
	return resp
}

func expectStatus(t *testing.T, resp *http.Response, want int) {
	t.Helper()
	if resp.StatusCode != want {
		body, _ := io.ReadAll(resp.Body)
		t.Fatalf("%s %s: status = %d, want %d, body = %s", resp.Request.Method, resp.Request.URL.Path, resp.StatusCode, want, body)
	}
}

func decode[T any](t *testing.T, resp *http.Response) T {
	t.Helper()
	var value T
	if err := json.NewDecoder(resp.Body).Decode(&value); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	return value
}

func TestAuthFlow(t *testing.T) {
	ts := newTestServer(t)
	client := newClient(t)

	username := fmt.Sprintf("it_%d", time.Now().UnixNano())
	email := username + "@example.com"
	password := "correct-horse-battery"

	signup := apitypes.SignupInput{Username: username, Email: email, Password: password}

	resp := send(t, client, http.MethodGet, ts.URL+"/healthz", nil)
	expectStatus(t, resp, http.StatusOK)

	resp = send(t, client, http.MethodGet, ts.URL+"/v1/me", nil)
	expectStatus(t, resp, http.StatusUnauthorized)
	if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "unauthenticated" {
		t.Errorf("error code = %q, want unauthenticated", got)
	}

	resp = send(t, client, http.MethodPost, ts.URL+"/v1/auth/signup", signup)
	expectStatus(t, resp, http.StatusCreated)
	created := decode[apitypes.User](t, resp)
	if created.Username != username || created.Email != email {
		t.Errorf("signup response = %+v", created)
	}
	t.Cleanup(func() {
		pool, err := pgxpool.New(context.Background(), os.Getenv("TEST_DATABASE_URL"))
		if err != nil {
			t.Errorf("cleanup pool: %v", err)
			return
		}
		defer pool.Close()
		if _, err := pool.Exec(context.Background(), "delete from users where id = $1", created.ID); err != nil {
			t.Errorf("cleanup user: %v", err)
		}
	})

	var sessionCookie *http.Cookie
	for _, cookie := range resp.Cookies() {
		if cookie.Name == "session" {
			sessionCookie = cookie
		}
	}
	if sessionCookie == nil || !sessionCookie.HttpOnly || sessionCookie.SameSite != http.SameSiteLaxMode {
		t.Fatalf("session cookie missing or insecure: %+v", sessionCookie)
	}

	resp = send(t, client, http.MethodGet, ts.URL+"/v1/me", nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.User](t, resp); got.ID != created.ID {
		t.Errorf("me id = %d, want %d", got.ID, created.ID)
	}

	resp = send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/signup", signup)
	expectStatus(t, resp, http.StatusConflict)

	resp = send(t, client, http.MethodPost, ts.URL+"/v1/auth/logout", nil)
	expectStatus(t, resp, http.StatusNoContent)

	resp = send(t, client, http.MethodGet, ts.URL+"/v1/me", nil)
	expectStatus(t, resp, http.StatusUnauthorized)

	resp = send(t, client, http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: username, Password: "wrong-password"})
	expectStatus(t, resp, http.StatusUnauthorized)
	wrongPassword := decode[apitypes.ErrorBody](t, resp)

	resp = send(t, client, http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: "nobody_here", Password: password})
	expectStatus(t, resp, http.StatusUnauthorized)
	if unknownUser := decode[apitypes.ErrorBody](t, resp); unknownUser != wrongPassword {
		t.Errorf("unknown user error %+v differs from wrong password error %+v", unknownUser, wrongPassword)
	}

	resp = send(t, client, http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: email, Password: password})
	expectStatus(t, resp, http.StatusOK)

	resp = send(t, client, http.MethodGet, ts.URL+"/v1/me", nil)
	expectStatus(t, resp, http.StatusOK)
}

func TestSignupRejectsBadBodies(t *testing.T) {
	ts := newTestServer(t)
	client := newClient(t)

	tests := []struct {
		name string
		body string
		want int
	}{
		{"unknown field", `{"username":"abc","email":"a@b.co","password":"12345678","admin":true}`, http.StatusBadRequest},
		{"malformed json", `{`, http.StatusBadRequest},
		{"empty body", ``, http.StatusBadRequest},
		{"trailing data", `{"username":"abc","email":"a@b.co","password":"12345678"} {}`, http.StatusBadRequest},
		{"invalid username", `{"username":"A B","email":"a@b.co","password":"12345678"}`, http.StatusBadRequest},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			resp, err := client.Post(ts.URL+"/v1/auth/signup", "application/json", bytes.NewBufferString(tt.body))
			if err != nil {
				t.Fatal(err)
			}
			defer resp.Body.Close()
			expectStatus(t, resp, tt.want)
		})
	}
}
