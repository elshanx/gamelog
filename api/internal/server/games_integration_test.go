package server

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgxpool"
)

type fakeIGDB struct {
	mu     sync.Mutex
	calls  int
	status int
	body   string
}

func (f *fakeIGDB) respond(status int, body string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.status, f.body = status, body
}

func (f *fakeIGDB) callCount() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.calls
}

func (f *fakeIGDB) handleGames(w http.ResponseWriter, r *http.Request) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.calls++
	w.WriteHeader(f.status)
	io.WriteString(w, f.body)
}

func newGameTestApp(t *testing.T) (*httptest.Server, *pgxpool.Pool, *fakeIGDB) {
	t.Helper()

	fake := &fakeIGDB{status: http.StatusOK, body: `[]`}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /token", func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, `{"access_token":"token","expires_in":3600}`)
	})
	mux.HandleFunc("POST /v4/games", fake.handleGames)
	upstream := httptest.NewServer(mux)
	t.Cleanup(upstream.Close)

	ts, pool := newTestApp(t, igdb.NewClient("id", "secret", upstream.URL+"/token", upstream.URL+"/v4"))
	return ts, pool, fake
}

func uniqueGame(t *testing.T, pool *pgxpool.Pool) (id int64, slug string) {
	t.Helper()
	id = time.Now().UnixNano()
	slug = fmt.Sprintf("it-game-%d", id)
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "delete from games where id = $1", id); err != nil {
			t.Errorf("cleanup game: %v", err)
		}
	})
	return id, slug
}

func igdbGameJSON(id int64, slug, name string) string {
	return fmt.Sprintf(`{"id":%d,"name":%q,"slug":%q,"summary":"About %s.","cover":{"image_id":"abc"},"first_release_date":1431993600,"genres":[{"name":"RPG"}],"platforms":[{"name":"PC"},{"name":"PS4"}]}`, id, name, slug, name)
}

func ageFetchedAt(t *testing.T, pool *pgxpool.Pool, id int64, age time.Duration) {
	t.Helper()
	_, err := pool.Exec(context.Background(), "update games set fetched_at = now() - $2::interval where id = $1", id, fmt.Sprintf("%d seconds", int(age.Seconds())))
	if err != nil {
		t.Fatalf("age game: %v", err)
	}
}

func TestSearchGamesUpsertsAndReturnsSummaries(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	otherID, otherSlug := id+1, slug+"-b"
	t.Cleanup(func() { pool.Exec(context.Background(), "delete from games where id = $1", otherID) })
	fake.respond(http.StatusOK, fmt.Sprintf(`[%s,{"id":%d,"name":"Other","slug":%q}]`, igdbGameJSON(id, slug, "Test Quest"), otherID, otherSlug))

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q="+url.QueryEscape("  quest  "), nil)
	expectStatus(t, resp, http.StatusOK)
	result := decode[apitypes.GameSearchResult](t, resp)

	if len(result.Games) != 2 {
		t.Fatalf("len(games) = %d, want 2", len(result.Games))
	}
	first := result.Games[0]
	wantCover := "https://images.igdb.com/igdb/image/upload/t_cover_big/abc.jpg"
	if first.ID != id || first.Slug != slug || first.Name != "Test Quest" || first.CoverURL != wantCover || first.ReleaseYear == nil || *first.ReleaseYear != 2015 {
		t.Errorf("first summary = %+v", first)
	}
	if second := result.Games[1]; second.ReleaseYear != nil || second.CoverURL != "" {
		t.Errorf("second summary = %+v", second)
	}

	before := fake.callCount()
	resp = send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	game := decode[apitypes.Game](t, resp)
	if fake.callCount() != before {
		t.Error("detail after search called igdb, want cache hit")
	}
	if game.Summary != "About Test Quest." || game.ReleaseDate == nil || *game.ReleaseDate != "2015-05-19" ||
		strings.Join(game.Genres, ",") != "RPG" || strings.Join(game.Platforms, ",") != "PC,PS4" {
		t.Errorf("game = %+v", game)
	}
}

func TestSearchGamesRejectsInvalidQuery(t *testing.T) {
	ts, _, fake := newGameTestApp(t)

	for name, q := range map[string]string{
		"missing":    "",
		"blank":      url.QueryEscape("   "),
		"too long":   strings.Repeat("a", 101),
		"too long ü": strings.Repeat("ü", 101),
	} {
		t.Run(name, func(t *testing.T) {
			resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q="+q, nil)
			expectStatus(t, resp, http.StatusBadRequest)
			if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "invalid_query" {
				t.Errorf("error code = %q, want invalid_query", got)
			}
		})
	}

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q="+strings.Repeat("ü", 100), nil)
	expectStatus(t, resp, http.StatusOK)
	if fake.callCount() != 1 {
		t.Errorf("igdb calls = %d, want 1", fake.callCount())
	}
}

func TestSearchGamesUpstreamFailure(t *testing.T) {
	ts, _, fake := newGameTestApp(t)
	fake.respond(http.StatusInternalServerError, `oops`)

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q=zelda", nil)
	expectStatus(t, resp, http.StatusBadGateway)
	if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "upstream_unavailable" {
		t.Errorf("error code = %q, want upstream_unavailable", got)
	}
}

func TestGetGameFetchesOnMissThenCaches(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Fresh")+"]")

	for range 2 {
		resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
		expectStatus(t, resp, http.StatusOK)
		if got := decode[apitypes.Game](t, resp); got.ID != id || got.Name != "Fresh" {
			t.Errorf("game = %+v", got)
		}
	}
	if fake.callCount() != 1 {
		t.Errorf("igdb calls = %d, want 1", fake.callCount())
	}
}

func TestGetGameRefetchesStaleRow(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Old Name")+"]")
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil), http.StatusOK)

	ageFetchedAt(t, pool, id, gameCacheTTL+time.Hour)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "New Name")+"]")

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.Game](t, resp); got.Name != "New Name" {
		t.Errorf("name = %q, want New Name", got.Name)
	}
	if fake.callCount() != 2 {
		t.Errorf("igdb calls = %d, want 2", fake.callCount())
	}

	resp = send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	if fake.callCount() != 2 {
		t.Errorf("igdb calls after refresh = %d, want 2", fake.callCount())
	}
}

func TestGetGameServesStaleRowWhenUpstreamFails(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Stale")+"]")
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil), http.StatusOK)

	ageFetchedAt(t, pool, id, gameCacheTTL+time.Hour)
	fake.respond(http.StatusInternalServerError, `oops`)

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.Game](t, resp); got.Name != "Stale" {
		t.Errorf("name = %q, want Stale", got.Name)
	}
}

func TestGetGameNotFound(t *testing.T) {
	ts, _, fake := newGameTestApp(t)

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/it-no-such-game", nil)
	expectStatus(t, resp, http.StatusNotFound)
	if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "not_found" {
		t.Errorf("error code = %q, want not_found", got)
	}

	fake.respond(http.StatusInternalServerError, `oops`)
	resp = send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/it-no-such-game", nil)
	expectStatus(t, resp, http.StatusBadGateway)
	if got := decode[apitypes.ErrorBody](t, resp).Error.Code; got != "upstream_unavailable" {
		t.Errorf("error code = %q, want upstream_unavailable", got)
	}
}
