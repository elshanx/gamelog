package server

import (
	"bytes"
	"context"
	"fmt"
	"net/http"
	"os"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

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
