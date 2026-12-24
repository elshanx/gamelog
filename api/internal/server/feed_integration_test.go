package server

import (
	"context"
	"net/http"
	"os"
	"slices"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestOwnLogCannotBeLiked(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	author := signUp(t, ts, pool)
	entry := putLog(t, ts, author, game.slug, map[string]any{"status": "played"})
	likeURL := ts.URL + "/v1/logs/" + itoa(entry.ID) + "/like"

	resp := send(t, author.client, http.MethodPut, likeURL, nil)
	expectStatus(t, resp, http.StatusForbidden)
	if got := errorCode(t, resp); got != "own_log" {
		t.Errorf("error code = %q, want own_log", got)
	}
	expectStatus(t, send(t, author.client, http.MethodDelete, likeURL, nil), http.StatusNoContent)

	ctx := context.Background()
	if _, err := pool.Exec(ctx, "insert into log_likes (user_id, log_id) values ($1, $2)", author.self.ID, entry.ID); err != nil {
		t.Fatal(err)
	}
	migration, err := os.ReadFile("../db/migrations/00005_remove_own_likes.sql")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, string(migration)); err != nil {
		t.Fatal(err)
	}
	var likes int
	if err := pool.QueryRow(ctx, "select count(*) from log_likes where log_id = $1", entry.ID).Scan(&likes); err != nil {
		t.Fatal(err)
	}
	if likes != 0 {
		t.Errorf("own likes after migration = %d, want 0", likes)
	}
}

func TestSavingAnUnchangedLogKeepsItsPlace(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 2)
	user := signUp(t, ts, pool)
	body := map[string]any{"status": "played", "rating": 8, "review": "Same words"}
	first := putLog(t, ts, user, games[0].slug, body)
	second := putLog(t, ts, user, games[1].slug, body)

	again := putLog(t, ts, user, games[0].slug, body)

	if again.ID != first.ID || !again.UpdatedAt.Equal(first.UpdatedAt) {
		t.Errorf("unchanged save moved updatedAt from %v to %v", first.UpdatedAt, again.UpdatedAt)
	}
	resp := send(t, user.client, http.MethodGet, ts.URL+"/v1/users/"+user.self.Username+"/logs", nil)
	expectStatus(t, resp, http.StatusOK)
	if got := logIDs(decode[apitypes.LogPage](t, resp).Items); !slices.Equal(got, []int64{second.ID, first.ID}) {
		t.Errorf("order = %v, want %v", got, []int64{second.ID, first.ID})
	}
	body["rating"] = nil
	if changed := putLog(t, ts, user, games[0].slug, body); !changed.UpdatedAt.After(second.UpdatedAt) {
		t.Errorf("clearing the rating did not move updatedAt: %v", changed.UpdatedAt)
	}
}

func TestSpotlightCapsEachFollowedPlayer(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 5)
	viewer, quiet, busy, stranger := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	spotlight := func() []int64 {
		t.Helper()
		resp := send(t, viewer.client, http.MethodGet, ts.URL+"/v1/feed/spotlight", nil)
		expectStatus(t, resp, http.StatusOK)
		return logIDs(decode[apitypes.LogSpotlight](t, resp).Items)
	}
	body := map[string]any{"status": "played"}
	putLog(t, ts, stranger, games[0].slug, body)
	if got := spotlight(); len(got) != 0 {
		t.Errorf("spotlight without follows = %v, want empty", got)
	}
	for _, player := range []testUser{quiet, busy} {
		expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+player.self.Username+"/follow", nil), http.StatusNoContent)
	}
	quietLog := putLog(t, ts, quiet, games[0].slug, body)
	var busyLogs []int64
	for _, game := range games {
		busyLogs = append(busyLogs, putLog(t, ts, busy, game.slug, body).ID)
	}

	want := []int64{busyLogs[4], busyLogs[3], busyLogs[2], quietLog.ID}
	if got := spotlight(); !slices.Equal(got, want) {
		t.Errorf("spotlight = %v, want %v", got, want)
	}
	resp := send(t, viewer.client, http.MethodGet, ts.URL+"/v1/feed", nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.LogPage](t, resp).Items; len(got) != 6 {
		t.Errorf("feed length = %d, want every followed log", len(got))
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/feed/spotlight", nil), http.StatusUnauthorized)
}
