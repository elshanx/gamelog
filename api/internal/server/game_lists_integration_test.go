package server

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func startListTestApp(t *testing.T) (*httptest.Server, *Server, *fakeIGDB) {
	t.Helper()
	ts, srv, fake := startGameTestApp(t)
	clear := func() {
		if _, err := srv.pool.Exec(context.Background(), "delete from game_lists"); err != nil {
			t.Errorf("clear game lists: %v", err)
		}
	}
	clear()
	t.Cleanup(clear)
	return ts, srv, fake
}

func getList(t *testing.T, ts *httptest.Server, name string) []apitypes.GameListItem {
	t.Helper()
	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/game-lists/"+name, nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.GameList](t, resp).Games
}

func TestGameListIsCachedAndItsGamesOpen(t *testing.T) {
	ts, srv, fake := startListTestApp(t)
	first, firstSlug := uniqueGame(t, srv.pool)
	second, secondSlug := uniqueGame(t, srv.pool)
	fake.ranks = fmt.Sprintf(`[{"game_id":%d},{"game_id":%d}]`, second, first)
	fake.respond(http.StatusOK, fmt.Sprintf(`[%s,{"id":%d,"slug":%q,"name":"Later","first_release_date":1830211200,"release_dates":[{"date":1830211200,"date_format":2}]}]`,
		igdbGameJSON(first, firstSlug, "Sooner"), second, secondSlug))

	for range 2 {
		games := getList(t, ts, "popular")

		if len(games) != 2 || games[0].ID != second || games[1].ID != first {
			t.Fatalf("games = %+v", games)
		}
		if got := games[0]; *got.ReleaseDate != "2027-12-31" || *got.ReleasePrecision != apitypes.Year || *got.ReleaseYear != 2027 {
			t.Errorf("game = %+v", got)
		}
	}
	opened := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+secondSlug, nil)
	expectStatus(t, opened, http.StatusOK)
	if got := decode[apitypes.Game](t, opened).ReleasePrecision; got == nil || *got != apitypes.Year {
		t.Errorf("game precision = %v, want year", got)
	}
	if fake.callCount() != 5 {
		t.Errorf("igdb calls = %d, want 5", fake.callCount())
	}
}

func TestStaleGameListIsServedWhileIGDBMisbehaves(t *testing.T) {
	for name, upstream := range map[string]struct {
		status int
		body   string
	}{
		"error": {http.StatusInternalServerError, `oops`},
		"empty": {http.StatusOK, `[]`},
	} {
		t.Run(name, func(t *testing.T) {
			ts, srv, fake := startListTestApp(t)
			id, slug := uniqueGame(t, srv.pool)
			fake.ranks = fmt.Sprintf(`[{"game_id":%d}]`, id)
			fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Kept")+"]")
			getList(t, ts, "popular")
			if _, err := srv.pool.Exec(context.Background(), "update game_lists set fetched_at = now() - $1::interval", fmt.Sprintf("%d seconds", int((listCacheTTL+time.Minute).Seconds()))); err != nil {
				t.Fatalf("age list: %v", err)
			}
			fake.respond(upstream.status, upstream.body)

			stale := getList(t, ts, "popular")
			eventually(t, "a failed refresh", func() bool { return srv.refreshFailures.blocked(listKey("popular")) })
			after := fake.callCount()
			again := getList(t, ts, "popular")

			if len(stale) != 1 || len(again) != 1 || again[0].ID != id {
				t.Errorf("stale = %+v, again = %+v", stale, again)
			}
			if fake.callCount() != after {
				t.Errorf("igdb calls = %d, want %d while backing off", fake.callCount(), after)
			}
		})
	}
}

func TestGameListNeverFetchedBacksOff(t *testing.T) {
	ts, _, fake := startListTestApp(t)
	fake.respond(http.StatusInternalServerError, `oops`)

	for range 3 {
		resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/game-lists/new", nil)
		expectStatus(t, resp, http.StatusBadGateway)
		if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "upstream_unavailable" {
			t.Errorf("error code = %q, want upstream_unavailable", got)
		}
	}

	if fake.callCount() != 1 {
		t.Errorf("igdb calls = %d, want 1", fake.callCount())
	}
}

func TestUnknownGameList(t *testing.T) {
	ts, _, fake := startListTestApp(t)

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/game-lists/logs", nil)

	expectStatus(t, resp, http.StatusNotFound)
	if fake.callCount() != 0 {
		t.Errorf("igdb calls = %d, want 0", fake.callCount())
	}
}
