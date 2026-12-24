package server

import (
	"context"
	"net/http"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"golang.org/x/time/rate"
)

func expectRateLimited(t *testing.T, resp *http.Response) {
	t.Helper()
	expectStatus(t, resp, http.StatusTooManyRequests)
	if resp.Header.Get("Retry-After") != "1" {
		t.Errorf("Retry-After = %q, want 1", resp.Header.Get("Retry-After"))
	}
	if got := errorCode(t, resp); got != "rate_limited" {
		t.Errorf("error code = %q, want rate_limited", got)
	}
}

func TestParallelFailedLoginsAreLimited(t *testing.T) {
	ts, pool := newTestApp(t, igdb.NewClient("", "", "", ""), newFakeImages(t))
	user := signUp(t, ts, pool)

	for name, login := range map[string]string{"real": user.self.Username, "unknown": "it_nobody_here"} {
		t.Run(name, func(t *testing.T) {
			statuses := make(chan int, 20)
			var wg sync.WaitGroup
			for range 20 {
				wg.Go(func() {
					body := `{"login":"` + login + `","password":"wrong-password"}`
					resp, err := http.Post(ts.URL+"/v1/auth/login", "application/json", strings.NewReader(body))
					if err != nil {
						statuses <- 0
						return
					}
					resp.Body.Close()
					statuses <- resp.StatusCode
				})
			}
			wg.Wait()
			close(statuses)

			counts := map[int]int{}
			for status := range statuses {
				counts[status]++
			}
			if counts[http.StatusUnauthorized] != 5 || counts[http.StatusTooManyRequests] != 15 {
				t.Errorf("statuses = %v, want 5 unauthorized and 15 limited", counts)
			}
			upper := apitypes.LoginInput{Login: " " + strings.ToUpper(login), Password: "correct-horse-battery"}
			expectRateLimited(t, send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", upper))
		})
	}

	time.Sleep(1100 * time.Millisecond)
	correct := apitypes.LoginInput{Login: user.self.Username, Password: "correct-horse-battery"}
	wrong := apitypes.LoginInput{Login: user.self.Username, Password: "wrong-password"}
	expectStatus(t, send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", correct), http.StatusOK)
	for range 5 {
		expectStatus(t, send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", wrong), http.StatusUnauthorized)
	}
}

func TestSignupsShareOneRateCap(t *testing.T) {
	ts, srv := startTestApp(t, igdb.NewClient("", "", "", ""), newFakeImages(t))
	if srv.signups.Burst() < 100 {
		t.Errorf("burst = %d, want room for 100 sign-ups at once", srv.signups.Burst())
	}
	srv.signups = rate.NewLimiter(0, 1)

	invalid := apitypes.SignupInput{Username: "no", Email: "bad", Password: "short"}
	expectStatus(t, send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/signup", invalid), http.StatusBadRequest)
	signUp(t, ts, srv.pool)
	second := apitypes.SignupInput{Username: "it_over_the_cap", Email: "cap@example.com", Password: "correct-horse-battery"}
	expectRateLimited(t, send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/signup", second))
}

func TestSweepSessionsDeletesOnlyExpiredAndStops(t *testing.T) {
	ts, srv := startTestApp(t, igdb.NewClient("", "", "", ""), newFakeImages(t))
	user := signUp(t, ts, srv.pool)
	count := func() (total int) {
		t.Helper()
		row := srv.pool.QueryRow(context.Background(), "select count(*) from sessions where user_id = $1", user.self.ID)
		if err := row.Scan(&total); err != nil {
			t.Fatal(err)
		}
		return total
	}
	_, err := srv.pool.Exec(context.Background(),
		"insert into sessions (token_hash, user_id, expires_at) values (sha256(gen_random_uuid()::text::bytea), $1, now() - interval '1 second')",
		user.self.ID)
	if err != nil {
		t.Fatal(err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	stopped := make(chan struct{})
	go func() {
		defer close(stopped)
		srv.SweepSessions(ctx)
	}()
	for deadline := time.Now().Add(5 * time.Second); count() != 1 && time.Now().Before(deadline); {
		time.Sleep(10 * time.Millisecond)
	}
	cancel()

	select {
	case <-stopped:
	case <-time.After(5 * time.Second):
		t.Fatal("sweep did not stop")
	}
	if got := count(); got != 1 {
		t.Errorf("sessions = %d, want only the live one", got)
	}
	expectStatus(t, send(t, user.client, http.MethodGet, ts.URL+"/v1/me", nil), http.StatusOK)
}
