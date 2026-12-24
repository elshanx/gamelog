package server

import (
	"context"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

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
