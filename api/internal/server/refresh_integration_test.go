package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func cacheStaleGame(t *testing.T, ts *httptest.Server, pool *pgxpool.Pool, fake *fakeIGDB) (int64, string) {
	t.Helper()
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Stale")+"]")
	getGame(t, ts, slug)
	ageFetchedAt(t, pool, id, gameCacheTTL+time.Hour)
	return id, slug
}

func TestStaleGameIsServedAtOnceAndRefreshed(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	id, slug := cacheStaleGame(t, ts, srv.pool, fake)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Fresh")+"]")
	release := fake.hold(t)

	start := time.Now()
	stale := getGame(t, ts, slug)
	took := time.Since(start)
	release()
	srv.shared.running.Wait()

	if took > time.Second || stale.Name != "Stale" {
		t.Errorf("first open took %v with name %q, want the stale row at once", took, stale.Name)
	}
	if got := getGame(t, ts, slug); got.Name != "Fresh" || fake.callCount() != 2 {
		t.Errorf("name = %q after %d igdb calls, want Fresh and 2", got.Name, fake.callCount())
	}
}

func TestFailedRefreshIsNotRetried(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	_, slug := cacheStaleGame(t, ts, srv.pool, fake)
	fake.respond(http.StatusInternalServerError, `oops`)

	for range 3 {
		if got := getGame(t, ts, slug); got.Name != "Stale" {
			t.Errorf("name = %q, want Stale", got.Name)
		}
		srv.shared.running.Wait()
	}

	if fake.callCount() != 2 {
		t.Errorf("igdb calls = %d, want 2", fake.callCount())
	}
}

func TestDrainCancelsAHangingRefresh(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	_, slug := cacheStaleGame(t, ts, srv.pool, fake)
	fake.hold(t)
	getGame(t, ts, slug)
	eventually(t, "the refresh call", func() bool { return fake.callCount() == 2 })

	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	start := time.Now()
	srv.Drain(ctx)

	if took := time.Since(start); took > time.Second || srv.refreshing.Load() {
		t.Errorf("drain took %v with a refresh running = %v", took, srv.refreshing.Load())
	}
}

func TestOnlyOneStaleGameRefreshesAtATime(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	_, first := cacheStaleGame(t, ts, srv.pool, fake)
	_, second := cacheStaleGame(t, ts, srv.pool, fake)
	release := fake.hold(t)

	getGame(t, ts, first)
	getGame(t, ts, second)
	eventually(t, "the refresh call", func() bool { return fake.callCount() == 3 })
	time.Sleep(600 * time.Millisecond)
	calls := fake.callCount()
	release()
	srv.shared.running.Wait()

	if calls != 3 {
		t.Errorf("igdb calls = %d, want 3", calls)
	}
}
