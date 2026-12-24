package server

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"sync"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func itoa(id int64) string {
	return strconv.FormatInt(id, 10)
}

func putFavourites(t *testing.T, ts *httptest.Server, user testUser, body any) *http.Response {
	t.Helper()
	return send(t, user.client, http.MethodPut, ts.URL+"/v1/me/favourites", body)
}

func getFavourites(t *testing.T, ts *httptest.Server, client *http.Client, username string) []apitypes.GameSummary {
	t.Helper()
	resp := send(t, client, http.MethodGet, ts.URL+"/v1/users/"+username, nil)
	expectStatus(t, resp, http.StatusOK)
	favourites := decode[apitypes.Profile](t, resp).Favourites
	if favourites == nil {
		t.Fatal("favourites is null, want a list")
	}
	return favourites
}

func expectFavourites(t *testing.T, got []apitypes.GameSummary, want ...testGame) {
	t.Helper()
	if len(got) != len(want) {
		t.Fatalf("favourites = %+v, want %+v", got, want)
	}
	for i := range want {
		expectSeededSummary(t, got[i], want[i])
	}
}

func TestFavouritesReplaceInOrder(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 5)
	user, other := signUp(t, ts, pool), signUp(t, ts, pool)
	paintSeeded(t, pool, games)
	expectFavourites(t, getFavourites(t, ts, newClient(t), user.self.Username))

	body := apitypes.FavouritesInput{Slugs: []string{games[2].slug, games[0].slug, games[3].slug, games[1].slug}}
	expectStatus(t, putFavourites(t, ts, user, body), http.StatusNoContent)
	for _, client := range []*http.Client{newClient(t), other.client} {
		expectFavourites(t, getFavourites(t, ts, client, user.self.Username), games[2], games[0], games[3], games[1])
	}
	expectFavourites(t, getFavourites(t, ts, user.client, other.self.Username))

	body.Slugs = []string{games[4].slug, games[2].slug}
	expectStatus(t, putFavourites(t, ts, user, body), http.StatusNoContent)
	expectFavourites(t, getFavourites(t, ts, user.client, user.self.Username), games[4], games[2])

	expectStatus(t, putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{}}), http.StatusNoContent)
	expectFavourites(t, getFavourites(t, ts, user.client, user.self.Username))
}

func TestFavouritesRejectBadInput(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 5)
	user := signUp(t, ts, pool)
	paintSeeded(t, pool, games)
	expectStatus(t, putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{games[0].slug}}), http.StatusNoContent)

	for name, tt := range map[string]struct {
		slugs         []string
		code, message string
	}{
		"missing":   {nil, "invalid_favourites", "slugs is required"},
		"too many":  {[]string{games[0].slug, games[1].slug, games[2].slug, games[3].slug, games[4].slug}, "invalid_favourites", "at most 4 favourites"},
		"duplicate": {[]string{games[1].slug, games[1].slug}, "invalid_favourites", "duplicate game: " + games[1].slug},
		"unknown":   {[]string{games[1].slug, "it-no-such-game"}, "invalid_favourites", "unknown game: it-no-such-game"},
	} {
		resp := putFavourites(t, ts, user, map[string]any{"slugs": tt.slugs})
		expectStatus(t, resp, http.StatusBadRequest)
		if got := decode[apitypes.ErrorBody](t, resp).Error; got.Code != tt.code || got.Message != tt.message {
			t.Errorf("%s: error = %+v", name, got)
		}
	}
	expectStatus(t, putFavourites(t, ts, user, map[string]any{"games": []string{}}), http.StatusBadRequest)
	expectStatus(t, putFavourites(t, ts, testUser{client: newClient(t)}, map[string]any{"slugs": []string{}}), http.StatusUnauthorized)
	expectFavourites(t, getFavourites(t, ts, user.client, user.self.Username), games[0])
}

func TestFavouritesUpstreamFailure(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	user := signUp(t, ts, pool)
	fake.respond(http.StatusInternalServerError, `oops`)

	resp := putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{"it-uncached-game"}})

	expectStatus(t, resp, http.StatusBadGateway)
}

func TestFavouritesFetchUncachedGame(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	user := signUp(t, ts, pool)
	id, slug := uniqueGame(t, pool)
	t.Cleanup(func() { pool.Exec(context.Background(), "delete from favourites where game_id = $1", id) })
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")

	expectStatus(t, putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{slug}}), http.StatusNoContent)
	waitForTheme(t, pool, id)

	got := getFavourites(t, ts, user.client, user.self.Username)
	if len(got) != 1 || got[0].ID != id || got[0].ArtworkURL != artPrefix+"art1.jpg" {
		t.Fatalf("favourites = %+v", got)
	}
	expectTheme(t, got[0].Theme)
}

func TestFavouritesConcurrentReplace(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 2)
	user := signUp(t, ts, pool)
	paintSeeded(t, pool, games)

	var wg sync.WaitGroup
	for i := range 8 {
		wg.Go(func() {
			body := fmt.Sprintf(`{"slugs":[%q,%q]}`, games[i%2].slug, games[1-i%2].slug)
			resp := putRaw(t, user.client, ts.URL+"/v1/me/favourites", body)
			if resp != http.StatusNoContent {
				t.Errorf("status = %d", resp)
			}
		})
	}
	wg.Wait()

	if got := getFavourites(t, ts, user.client, user.self.Username); len(got) != 2 {
		t.Errorf("favourites = %+v", got)
	}
}

func putRaw(t *testing.T, client *http.Client, url, body string) int {
	req, err := http.NewRequest(http.MethodPut, url, strings.NewReader(body))
	if err != nil {
		t.Error(err)
		return 0
	}
	resp, err := client.Do(req)
	if err != nil {
		t.Error(err)
		return 0
	}
	defer resp.Body.Close()
	return resp.StatusCode
}
