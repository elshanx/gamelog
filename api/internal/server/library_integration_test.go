package server

import (
	"context"
	"net/http"
	"slices"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

func seedArt(t *testing.T, pool *pgxpool.Pool, games []testGame) {
	t.Helper()
	for _, game := range games {
		_, err := pool.Exec(context.Background(),
			"update games set artwork_url = 'art', cover_url = 'cover', release_date = '2015-05-19' where id = $1", game.id)
		if err != nil {
			t.Fatal(err)
		}
	}
}

func expectSeededSummary(t *testing.T, got apitypes.GameSummary, want testGame) {
	t.Helper()
	if got.ID != want.id || got.Slug != want.slug || got.Name == "" || got.CoverURL != "cover" || got.ArtworkURL != "art" ||
		got.ReleaseYear == nil || *got.ReleaseYear != 2015 {
		t.Errorf("summary = %+v, want seeded %s", got, want.slug)
	}
}

func TestLibraryShelves(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 5)
	owner, fan := signUp(t, ts, pool), signUp(t, ts, pool)
	seedArt(t, pool, games)

	older := putLog(t, ts, owner, games[0].slug, map[string]any{"status": "played", "rating": 9})
	newer := putLog(t, ts, owner, games[1].slug, map[string]any{"status": "played", "rating": 8})
	playing := putLog(t, ts, owner, games[2].slug, map[string]any{"status": "playing", "rating": 8})
	firstBacklog := putLog(t, ts, owner, games[3].slug, map[string]any{"status": "backlog"})
	lastBacklog := putLog(t, ts, owner, games[4].slug, map[string]any{"status": "backlog"})
	if _, err := pool.Exec(context.Background(), "update logs set played_at = played_at - interval '1 day' where id = $1", older.ID); err != nil {
		t.Fatal(err)
	}
	putLog(t, ts, owner, games[0].slug, map[string]any{"status": "played", "rating": 9, "review": "edited last"})
	expectStatus(t, send(t, fan.client, http.MethodPut, ts.URL+"/v1/logs/"+itoa(older.ID)+"/like", nil), http.StatusNoContent)

	shelf := func(client *http.Client, status string) apitypes.LibraryShelf {
		t.Helper()
		resp := send(t, client, http.MethodGet, ts.URL+"/v1/users/"+owner.self.Username+"/library/"+status, nil)
		expectStatus(t, resp, http.StatusOK)
		return decode[apitypes.LibraryShelf](t, resp)
	}
	played, playingShelf, backlog := shelf(fan.client, "played"), shelf(fan.client, "playing"), shelf(fan.client, "backlog")

	for name, got := range map[string]struct {
		got  apitypes.LibraryShelf
		want []int64
	}{
		"played":  {played, []int64{newer.ID, older.ID}},
		"playing": {playingShelf, []int64{playing.ID}},
		"backlog": {backlog, []int64{lastBacklog.ID, firstBacklog.ID}},
	} {
		if ids := logIDs(got.got.Items); !slices.Equal(ids, got.want) || got.got.Total != int64(len(got.want)) {
			t.Errorf("%s = %v (total %d), want %v", name, ids, got.got.Total, got.want)
		}
	}

	liked := played.Items[1]
	if liked.LikeCount != 1 || !liked.LikedByViewer || liked.User.ID != owner.self.ID || liked.Review != "edited last" || liked.PlayedAt == nil {
		t.Errorf("liked log = %+v", liked)
	}
	expectSeededSummary(t, liked.Game, games[0])
	if playingShelf.Items[0].PlayedAt != nil || backlog.Items[0].PlayedAt != nil {
		t.Error("playedAt set outside played")
	}

	anonymous := shelf(newClient(t), "played").Items[1]
	if anonymous.LikeCount != 1 || anonymous.LikedByViewer {
		t.Errorf("anonymous view = %+v", anonymous)
	}

	feedUser := signUp(t, ts, pool)
	expectStatus(t, send(t, feedUser.client, http.MethodPut, ts.URL+"/v1/users/"+owner.self.Username+"/follow", nil), http.StatusNoContent)
	resp := send(t, feedUser.client, http.MethodGet, ts.URL+"/v1/feed", nil)
	expectStatus(t, resp, http.StatusOK)
	feed := decode[apitypes.LogPage](t, resp).Items
	if len(feed) != 5 || feed[0].ID != older.ID || feed[0].PlayedAt == nil {
		t.Fatalf("feed = %+v", feed)
	}
	expectSeededSummary(t, feed[0].Game, games[0])
}

func TestPlayedAtFollowsStatus(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 2)
	user := signUp(t, ts, pool)
	log := func(slug, status, review string) *time.Time {
		return putLog(t, ts, user, slug, map[string]any{"status": status, "review": review}).PlayedAt
	}

	if got := log(games[0].slug, "backlog", ""); got != nil {
		t.Errorf("backlog playedAt = %v", got)
	}
	if got := log(games[0].slug, "playing", ""); got != nil {
		t.Errorf("playing playedAt = %v", got)
	}
	first := log(games[0].slug, "played", "")
	if first == nil || time.Since(*first) > time.Minute {
		t.Fatalf("played playedAt = %v", first)
	}
	if edited := log(games[0].slug, "played", "edited"); edited == nil || !edited.Equal(*first) {
		t.Errorf("edited playedAt = %v, want %v", edited, first)
	}
	if got := log(games[0].slug, "backlog", ""); got != nil {
		t.Errorf("playedAt after leaving played = %v", got)
	}
	if again := log(games[0].slug, "played", ""); again == nil || !again.After(*first) {
		t.Errorf("playedAt after replaying = %v, want after %v", again, first)
	}
	if got := log(games[1].slug, "played", ""); got == nil {
		t.Error("new played log has no playedAt")
	}
}
