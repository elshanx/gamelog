package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"

	"github.com/elshanx/gamelog/api/internal/auth"
	"golang.org/x/time/rate"
)

func TestPasswordReset(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	other := secondSession(t, ts, user.self.Username)

	known := requestReset(t, ts, strings.ToUpper(user.self.Email))
	unknown := requestReset(t, ts, "nobody_at_all@example.com")
	expectStatus(t, known, http.StatusAccepted)
	expectStatus(t, unknown, http.StatusAccepted)
	if a, b := readBody(t, known), readBody(t, unknown); a != b {
		t.Errorf("bodies differ: %q and %q", a, b)
	}
	token := issueToken(t, ts, box, user.self.Email)
	if sent := box.tokens(t); len(sent) != 1 {
		t.Fatalf("sent %d links, want 1 within the cooldown", len(sent))
	}

	var stored []byte
	if err := box.srv.pool.QueryRow(context.Background(), "select token_hash from password_resets where user_id = $1", user.self.ID).Scan(&stored); err != nil {
		t.Fatal(err)
	}
	if string(stored) == token || string(stored) != string(auth.HashToken(token)) {
		t.Error("token is not stored hashed")
	}

	expectStatus(t, confirmReset(t, ts, token, "short"), http.StatusBadRequest)
	expectStatus(t, confirmReset(t, ts, token, "a-brand-new-password"), http.StatusNoContent)

	for name, client := range map[string]*http.Client{"first": user.client, "second": other} {
		if got := meStatus(t, ts, client); got != http.StatusUnauthorized {
			t.Errorf("%s session status = %d, want 401", name, got)
		}
	}
	if got := loginStatus(t, ts, user.self.Username, password); got != http.StatusUnauthorized {
		t.Errorf("old password status = %d", got)
	}
	if got := loginStatus(t, ts, user.self.Username, "a-brand-new-password"); got != http.StatusOK {
		t.Errorf("new password status = %d", got)
	}
	reused := confirmReset(t, ts, token, "another-password-here")
	expectStatus(t, reused, http.StatusBadRequest)
	if got := errorCode(t, reused); got != "invalid_token" {
		t.Errorf("reused token code = %q", got)
	}
}

func TestPasswordResetRejectsExpiredAndForgedTokens(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	token := issueToken(t, ts, box, user.self.Email)
	if _, err := box.srv.pool.Exec(context.Background(), "update password_resets set expires_at = now() - interval '1 second' where user_id = $1", user.self.ID); err != nil {
		t.Fatal(err)
	}

	for name, forged := range map[string]string{"expired": token, "forged": "not-a-token", "empty": ""} {
		resp := confirmReset(t, ts, forged, "a-brand-new-password")
		if resp.StatusCode != http.StatusBadRequest || errorCode(t, resp) != "invalid_token" {
			t.Errorf("%s token status = %d", name, resp.StatusCode)
		}
	}
	if got := meStatus(t, ts, user.client); got != http.StatusOK {
		t.Errorf("session status = %d, want 200", got)
	}
}

func TestPasswordResetTokenWorksOnceUnderConcurrency(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	token := issueToken(t, ts, box, user.self.Email)

	var accepted atomic.Int32
	var group sync.WaitGroup
	for range 6 {
		group.Go(func() {
			if confirmReset(t, ts, token, "a-brand-new-password").StatusCode == http.StatusNoContent {
				accepted.Add(1)
			}
		})
	}
	group.Wait()

	if accepted.Load() != 1 {
		t.Errorf("accepted = %d, want 1", accepted.Load())
	}
}

func TestPasswordResetLimitsAndAvailability(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	expectStatus(t, requestReset(t, ts, "not-an-email"), http.StatusBadRequest)
	token := issueToken(t, ts, box, user.self.Email)

	box.srv.resetRequests = rate.NewLimiter(0, 0)
	box.srv.resetAttempts = rate.NewLimiter(0, 0)
	expectRateLimited(t, requestReset(t, ts, user.self.Email))
	expectRateLimited(t, confirmReset(t, ts, token, "a-brand-new-password"))
	expectStatus(t, confirmReset(t, ts, "junk", "a-brand-new-password"), http.StatusBadRequest)

	box.srv.sendReset = nil
	for _, email := range []string{user.self.Email, "nobody_at_all@example.com"} {
		resp := requestReset(t, ts, email)
		expectStatus(t, resp, http.StatusServiceUnavailable)
		if got := errorCode(t, resp); got != "reset_unavailable" {
			t.Errorf("code = %q", got)
		}
	}
}

func TestSessionCannotStartWithAReplacedPassword(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	stale, err := box.srv.queries.GetUserByUsername(context.Background(), user.self.Username)
	if err != nil {
		t.Fatal(err)
	}
	token := issueToken(t, ts, box, user.self.Email)
	expectStatus(t, confirmReset(t, ts, token, "a-brand-new-password"), http.StatusNoContent)

	err = box.srv.sessions.Start(context.Background(), box.srv.queries, httptest.NewRecorder(), stale)

	if err != auth.ErrStaleCredentials {
		t.Errorf("err = %v, want ErrStaleCredentials", err)
	}
}
