package server

import (
	"net/http"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestFeedGamesCountsFollowedPlayers(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 2)
	viewer, first, second := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	for _, player := range []testUser{first, second} {
		expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+player.self.Username+"/follow", nil), http.StatusNoContent)
	}
	putLog(t, ts, first, games[0].slug, map[string]any{"status": "played", "rating": 8})
	putLog(t, ts, second, games[0].slug, map[string]any{"status": "playing", "rating": 6})
	putLog(t, ts, second, games[1].slug, map[string]any{"status": "played"})

	resp := send(t, viewer.client, http.MethodGet, ts.URL+"/v1/feed/games", nil)
	expectStatus(t, resp, http.StatusOK)

	items := decode[apitypes.FeedGames](t, resp).Items
	if len(items) != 1 || items[0].Game.Slug != games[0].slug || items[0].PlayerCount != 2 {
		t.Fatalf("items = %+v, want only the shared game with 2 players", items)
	}
	if items[0].AverageRating == nil || *items[0].AverageRating != 7 || len(items[0].Players) != 2 {
		t.Errorf("rating = %v, players = %d, want 7 and 2", items[0].AverageRating, len(items[0].Players))
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/feed/games", nil), http.StatusUnauthorized)
}
