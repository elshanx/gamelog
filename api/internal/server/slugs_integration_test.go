package server

import (
	"context"
	"fmt"
	"net/http"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestReusedSlugMovesToTheNewGame(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	pool := srv.pool
	oldID, slug := uniqueGame(t, pool)
	newID := oldID + 1
	t.Cleanup(func() { pool.Exec(context.Background(), "delete from games where id = $1", newID) })
	user := signUp(t, ts, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(oldID, slug, "Old")+"]")
	putLog(t, ts, user, slug, apitypes.LogInput{Status: apitypes.Played, Review: "kept"})

	ageFetchedAt(t, pool, oldID, gameCacheTTL+time.Hour)
	fake.respond(http.StatusOK, "["+igdbGameJSON(newID, slug, "New")+"]")
	getGame(t, ts, slug)
	srv.shared.running.Wait()
	if got := getGame(t, ts, slug); got.ID != newID {
		t.Fatalf("game = %+v, want id %d", got, newID)
	}

	retired := fmt.Sprintf("%s~%d", slug, oldID)
	ageFetchedAt(t, pool, oldID, gameCacheTTL+time.Hour)
	before := fake.callCount()
	if got := getGame(t, ts, retired); got.ID != oldID || fake.callCount() != before {
		t.Errorf("retired game = %+v after %d igdb calls, want id %d and none", got, fake.callCount()-before, oldID)
	}
	for _, path := range []string{"/v1/games/" + retired + "/logs", "/v1/users/" + user.self.Username + "/logs"} {
		resp := send(t, user.client, http.MethodGet, ts.URL+path, nil)
		expectStatus(t, resp, http.StatusOK)
		page := decode[apitypes.LogPage](t, resp)
		if len(page.Items) != 1 || page.Items[0].Review != "kept" || page.Items[0].Game.Slug != retired {
			t.Errorf("%s = %+v", path, page.Items)
		}
	}
	expectStatus(t, send(t, user.client, http.MethodDelete, ts.URL+"/v1/games/"+retired+"/log", nil), http.StatusNoContent)
}

func TestSearchWithOneSlugTwiceSavesBoth(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	t.Cleanup(func() { pool.Exec(context.Background(), "delete from games where id = $1", id+1) })
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "First")+","+igdbGameJSON(id+1, slug, "Second")+"]")

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q=twins", nil)
	expectStatus(t, resp, http.StatusOK)
	games := decode[apitypes.GameSearchResult](t, resp).Games

	if len(games) != 2 || games[0].Slug != slug || games[1].Slug != fmt.Sprintf("%s~%d", slug, id+1) {
		t.Errorf("games = %+v", games)
	}
}

func TestMalformedSlugIsNotLookedUpUpstream(t *testing.T) {
	ts, _, fake := newGameTestApp(t)

	for _, slug := range []string{"a%252F..%252Fme", "Upper-Case", "with%20space"} {
		expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+slug, nil), http.StatusNotFound)
	}

	if calls := fake.callCount(); calls != 0 {
		t.Errorf("igdb calls = %d, want none", calls)
	}
}
