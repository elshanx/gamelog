package server

import (
	"net/http"
	"slices"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestFeedScopeEveryoneIncludesStrangersButNotBlockedUsers(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 1)
	viewer, stranger, blocked := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	body := map[string]any{"status": "played"}
	own := putLog(t, ts, viewer, games[0].slug, body)
	other := putLog(t, ts, stranger, games[0].slug, body)
	putLog(t, ts, blocked, games[0].slug, body)
	expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+blocked.self.Username+"/block", nil), http.StatusNoContent)
	feed := func(query string) []int64 {
		t.Helper()
		resp := send(t, viewer.client, http.MethodGet, ts.URL+"/v1/feed"+query, nil)
		expectStatus(t, resp, http.StatusOK)
		return logIDs(decode[apitypes.LogPage](t, resp).Items)
	}

	if got := feed(""); len(got) != 0 {
		t.Errorf("friends feed without follows = %v, want empty", got)
	}
	if got, want := feed("?scope=everyone"), []int64{other.ID, own.ID}; !slices.Equal(got, want) {
		t.Errorf("everyone feed = %v, want %v", got, want)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/feed?scope=everyone", nil), http.StatusUnauthorized)
}
