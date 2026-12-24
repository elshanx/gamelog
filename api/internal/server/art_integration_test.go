package server

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"regexp"
	"slices"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

const artPrefix = "https://images.igdb.com/igdb/image/upload/t_1080p/"

var themeColor = regexp.MustCompile(`^#[0-9a-f]{6}$`)

func artGameJSON(id int64, slug, artwork, cover string) string {
	return fmt.Sprintf(`{"id":%d,"name":"Art Game","slug":%q,"cover":{"image_id":%q},`+
		`"artworks":[{"image_id":%q,"width":1920,"height":1080,"artwork_type":2}],`+
		`"involved_companies":[{"id":1,"developer":true,"company":{"name":"Test Studio"}}]}`, id, slug, cover, artwork)
}

func expectTheme(t *testing.T, got *apitypes.Theme) {
	t.Helper()
	if got == nil {
		t.Fatal("theme is null, want six colours")
	}
	for _, value := range []string{got.Deep, got.Panel, got.Accent, got.Soft, got.Ink, got.Mute} {
		if !themeColor.MatchString(value) {
			t.Errorf("theme = %+v, want six hex colours", *got)
		}
	}
}

func getGame(t *testing.T, ts *httptest.Server, slug string) apitypes.Game {
	t.Helper()
	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.Game](t, resp)
}

func searchOne(t *testing.T, ts *httptest.Server) apitypes.GameSummary {
	t.Helper()
	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q="+url.QueryEscape("art"), nil)
	expectStatus(t, resp, http.StatusOK)
	games := decode[apitypes.GameSearchResult](t, resp).Games
	if len(games) != 1 {
		t.Fatalf("games = %+v", games)
	}
	return games[0]
}

func storedTheme(t *testing.T, pool *pgxpool.Pool, id int64) bool {
	t.Helper()
	var stored bool
	if err := pool.QueryRow(context.Background(), "select theme is not null from games where id = $1", id).Scan(&stored); err != nil {
		t.Fatal(err)
	}
	return stored
}

func TestGetGameReturnsArtDeveloperAndTheme(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")

	game := getGame(t, ts, slug)

	if game.ArtworkURL != artPrefix+"art1.jpg" || game.Developer != "Test Studio" {
		t.Errorf("game = %+v", game)
	}
	expectTheme(t, game.Theme)
	want := []string{"/igdb/image/upload/t_logo_med/art1.jpg", "/igdb/image/upload/t_cover_small/cov1.jpg"}
	if got := fake.images.paths(); !slices.Equal(got, want) {
		t.Errorf("image requests = %v, want %v", got, want)
	}
	if again := getGame(t, ts, slug); again.Theme == nil || *again.Theme != *game.Theme || len(fake.images.paths()) != 2 {
		t.Errorf("second read theme = %v after %d image requests", again.Theme, len(fake.images.paths()))
	}
}

func TestSearchNeverPaintsAndKeepsStoredTheme(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")

	found := searchOne(t, ts)
	if found.ArtworkURL != artPrefix+"art1.jpg" || found.Theme != nil || len(fake.images.paths()) != 0 {
		t.Fatalf("search = %+v after image requests %v", found, fake.images.paths())
	}

	opened := getGame(t, ts, slug)
	expectTheme(t, opened.Theme)

	if kept := searchOne(t, ts); kept.Theme == nil || *kept.Theme != *opened.Theme {
		t.Errorf("theme after same-art upsert = %v, want %v", kept.Theme, opened.Theme)
	}

	for _, change := range []struct{ name, artwork, cover string }{
		{"artwork", "art2", "cov1"},
		{"cover", "art2", "cov2"},
	} {
		fake.respond(http.StatusOK, "["+artGameJSON(id, slug, change.artwork, change.cover)+"]")
		if changed := searchOne(t, ts); changed.Theme != nil || storedTheme(t, pool, id) {
			t.Errorf("theme after %s change = %v, want null", change.name, changed.Theme)
		}
		expectTheme(t, getGame(t, ts, slug).Theme)
	}
}

func TestThemeIsNullWhenImagesFail(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	pool := srv.pool
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")
	fake.images.respond(http.StatusInternalServerError)

	failed := getGame(t, ts, slug)

	if failed.Theme != nil || failed.ArtworkURL != artPrefix+"art1.jpg" || storedTheme(t, pool, id) {
		t.Errorf("game = %+v, want null theme", failed)
	}
	fake.images.respond(http.StatusOK)
	clear(srv.paintFailures.retryAt)
	expectTheme(t, getGame(t, ts, slug).Theme)
}

func TestGameWithoutImagesHasNoArtOrTheme(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, fmt.Sprintf(`[{"id":%d,"name":"Bare","slug":%q}]`, id, slug))

	game := getGame(t, ts, slug)

	if game.ArtworkURL != "" || game.Developer != "" || game.Theme != nil || len(fake.images.paths()) != 0 {
		t.Errorf("game = %+v, image requests %v", game, fake.images.paths())
	}
}
