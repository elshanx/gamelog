package server

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

const artPrefix = "https://images.igdb.com/igdb/image/upload/t_1080p/"

func artGameJSON(id int64, slug, artwork, cover string) string {
	return fmt.Sprintf(`{"id":%d,"name":"Art Game","slug":%q,"cover":{"image_id":%q},`+
		`"artworks":[{"image_id":%q,"width":1920,"height":1080,"artwork_type":2}],`+
		`"involved_companies":[{"id":1,"developer":true,"company":{"name":"Test Studio"}}]}`, id, slug, cover, artwork)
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

func TestGetGameReturnsArtAndDeveloper(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")

	game := getGame(t, ts, slug)

	if game.ArtworkURL != artPrefix+"art1.jpg" || game.Developer != "Test Studio" {
		t.Errorf("game = %+v", game)
	}
}

func TestGameWithoutImagesHasNoArt(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, fmt.Sprintf(`[{"id":%d,"name":"Bare","slug":%q}]`, id, slug))

	game := getGame(t, ts, slug)

	if game.ArtworkURL != "" || game.Developer != "" {
		t.Errorf("game = %+v", game)
	}
}
