package server

import (
	"net/http"
	"net/http/httptest"
	"slices"
	"strconv"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func userURL(ts *httptest.Server, user testUser, path string) string {
	return ts.URL + "/v1/users/" + user.self.Username + path
}

func likeURL(ts *httptest.Server, log apitypes.Log) string {
	return ts.URL + "/v1/logs/" + strconv.FormatInt(log.ID, 10) + "/like"
}

func pageIDs(t *testing.T, client *http.Client, url string) []int64 {
	t.Helper()
	resp := send(t, client, http.MethodGet, url, nil)
	expectStatus(t, resp, http.StatusOK)
	return logIDs(decode[apitypes.LogPage](t, resp).Items)
}

func getProfile(t *testing.T, client *http.Client, url string) apitypes.Profile {
	t.Helper()
	resp := send(t, client, http.MethodGet, url, nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.Profile](t, resp)
}

func TestBlockHidesBothSidesAndRemovesFollows(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	game := seedGames(t, pool, 1)[0]
	blocker, blocked := signUp(t, ts, pool), signUp(t, ts, pool)
	review := map[string]any{"status": "played", "rating": 8, "review": "Fine"}
	blockersLog := putLog(t, ts, blocker, game.slug, review)
	blockedLog := putLog(t, ts, blocked, game.slug, review)
	expectStatus(t, send(t, blocker.client, http.MethodPut, userURL(ts, blocked, "/follow"), nil), http.StatusNoContent)
	expectStatus(t, send(t, blocked.client, http.MethodPut, userURL(ts, blocker, "/follow"), nil), http.StatusNoContent)

	expectStatus(t, send(t, blocker.client, http.MethodPut, userURL(ts, blocked, "/block"), nil), http.StatusNoContent)

	reviews := ts.URL + "/v1/games/" + game.slug + "/logs"
	if ids := pageIDs(t, blocker.client, reviews); !slices.Equal(ids, []int64{blockersLog.ID}) {
		t.Errorf("blocker sees %v", ids)
	}
	if ids := pageIDs(t, blocked.client, reviews); !slices.Equal(ids, []int64{blockedLog.ID}) {
		t.Errorf("blocked sees %v", ids)
	}
	if ids := pageIDs(t, newClient(t), reviews); len(ids) != 2 {
		t.Errorf("guest sees %v", ids)
	}
	if ids := pageIDs(t, blocker.client, ts.URL+"/v1/feed"); len(ids) != 0 {
		t.Errorf("feed = %v", ids)
	}

	seen := getProfile(t, blocker.client, userURL(ts, blocked, ""))
	if !seen.ViewerBlocks || seen.LogCount != 0 || seen.FollowerCount != 0 {
		t.Errorf("blocker's view = %+v", seen)
	}
	if after := getProfile(t, newClient(t), userURL(ts, blocker, "")); after.FollowerCount != 0 || after.FollowingCount != 0 {
		t.Errorf("follows kept: %+v", after)
	}
	for _, path := range []string{"", "/logs", "/library/played"} {
		expectStatus(t, send(t, blocked.client, http.MethodGet, userURL(ts, blocker, path), nil), http.StatusNotFound)
	}
	expectStatus(t, send(t, blocked.client, http.MethodPut, userURL(ts, blocker, "/follow"), nil), http.StatusNotFound)
	expectStatus(t, send(t, blocker.client, http.MethodPut, userURL(ts, blocked, "/follow"), nil), http.StatusForbidden)
	expectStatus(t, send(t, blocked.client, http.MethodPut, likeURL(ts, blockersLog), nil), http.StatusNotFound)
	expectStatus(t, send(t, blocker.client, http.MethodPut, likeURL(ts, blockedLog), nil), http.StatusNotFound)

	resp := send(t, blocker.client, http.MethodGet, ts.URL+"/v1/me/blocks", nil)
	expectStatus(t, resp, http.StatusOK)
	if list := decode[apitypes.BlockedUsers](t, resp); len(list.Items) != 1 || list.Items[0].ID != blocked.self.ID {
		t.Errorf("blocks = %+v", list)
	}

	expectStatus(t, send(t, blocker.client, http.MethodDelete, userURL(ts, blocked, "/block"), nil), http.StatusNoContent)
	if ids := pageIDs(t, blocked.client, reviews); len(ids) != 2 {
		t.Errorf("after unblock %v", ids)
	}
}

func TestBlockNeedsASessionAndAnotherPlayer(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	user := signUp(t, ts, pool)

	expectStatus(t, send(t, newClient(t), http.MethodPut, userURL(ts, user, "/block"), nil), http.StatusUnauthorized)
	expectStatus(t, send(t, user.client, http.MethodPut, userURL(ts, user, "/block"), nil), http.StatusBadRequest)
}
