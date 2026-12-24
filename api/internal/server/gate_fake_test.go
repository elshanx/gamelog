package server

import (
	"context"
	"net/http"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type gate struct {
	closed atomic.Pointer[chan struct{}]
}

func (g *gate) hold(t *testing.T) (release func()) {
	t.Helper()
	blocked := make(chan struct{})
	g.closed.Store(&blocked)
	release = sync.OnceFunc(func() { close(blocked) })
	t.Cleanup(release)
	return release
}

func (g *gate) wait(r *http.Request) {
	if blocked := g.closed.Load(); blocked != nil {
		select {
		case <-*blocked:
		case <-r.Context().Done():
		}
	}
}

func eventually(t *testing.T, what string, done func() bool) {
	t.Helper()
	for deadline := time.Now().Add(3 * time.Second); !done(); time.Sleep(10 * time.Millisecond) {
		if time.Now().After(deadline) {
			t.Fatalf("timed out waiting for %s", what)
		}
	}
}

func waitForTheme(t *testing.T, pool *pgxpool.Pool, id int64) {
	t.Helper()
	eventually(t, "a stored theme", func() bool { return storedTheme(t, pool, id) })
}

func statusOf(ctx context.Context, client *http.Client, url string) int {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return 0
	}
	resp, err := client.Do(req)
	if err != nil {
		return 0
	}
	defer resp.Body.Close()
	return resp.StatusCode
}
