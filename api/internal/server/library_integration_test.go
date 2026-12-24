package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

const seededTheme = `{"deep":"#000001","panel":"#000002","accent":"#000003","soft":"#000004","ink":"#000005","mute":"#000006"}`

var wantSeededTheme = apitypes.Theme{Deep: "#000001", Panel: "#000002", Accent: "#000003", Soft: "#000004", Ink: "#000005", Mute: "#000006"}

func paintSeeded(t *testing.T, pool *pgxpool.Pool, games []testGame) {
	t.Helper()
	for _, game := range games {
		_, err := pool.Exec(context.Background(),
			"update games set artwork_url = 'art', cover_url = 'cover', release_date = '2015-05-19', theme = $2 where id = $1", game.id, seededTheme)
		if err != nil {
			t.Fatal(err)
		}
	}
}

func expectSeededSummary(t *testing.T, got apitypes.GameSummary, want testGame) {
	t.Helper()
	if got.ID != want.id || got.Slug != want.slug || got.Name == "" || got.CoverURL != "cover" || got.ArtworkURL != "art" ||
		got.ReleaseYear == nil || *got.ReleaseYear != 2015 || got.Theme == nil || *got.Theme != wantSeededTheme {
		t.Errorf("summary = %+v, want seeded %s", got, want.slug)
	}
}

func getLibrary(t *testing.T, ts *httptest.Server, client *http.Client, username string) apitypes.Library {
	t.Helper()
	resp := send(t, client, http.MethodGet, ts.URL+"/v1/users/"+username+"/library", nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.Library](t, resp)
}

func TestLibraryEmpty(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	user := signUp(t, ts, pool)

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/"+user.self.Username+"/library", nil)
	expectStatus(t, resp, http.StatusOK)

	want := `{"averageRating":null,"backlog":{"items":[],"total":0},"played":{"items":[],"total":0},"playing":{"items":[],"total":0}}`
	if got := strings.TrimSpace(readBody(t, resp)); got != want {
		t.Errorf("library = %s, want %s", got, want)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/it_nobody/library", nil), http.StatusNotFound)
}

func TestLibraryShelves(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 5)
	owner, fan := signUp(t, ts, pool), signUp(t, ts, pool)
	paintSeeded(t, pool, games)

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

	library := getLibrary(t, ts, fan.client, owner.self.Username)

	for name, shelf := range map[string]struct {
		got  apitypes.LibraryShelf
		want []int64
	}{
		"played":  {library.Played, []int64{newer.ID, older.ID}},
		"playing": {library.Playing, []int64{playing.ID}},
		"backlog": {library.Backlog, []int64{lastBacklog.ID, firstBacklog.ID}},
	} {
		if got := logIDs(shelf.got.Items); !slices.Equal(got, shelf.want) || shelf.got.Total != int64(len(shelf.want)) {
			t.Errorf("%s = %v (total %d), want %v", name, got, shelf.got.Total, shelf.want)
		}
	}
	if library.AverageRating == nil || *library.AverageRating != 8.3 {
		t.Errorf("averageRating = %v, want 8.3", library.AverageRating)
	}

	liked := library.Played.Items[1]
	if liked.LikeCount != 1 || !liked.LikedByViewer || liked.User.ID != owner.self.ID || liked.Review != "edited last" || liked.PlayedAt == nil {
		t.Errorf("liked log = %+v", liked)
	}
	expectSeededSummary(t, liked.Game, games[0])
	if library.Playing.Items[0].PlayedAt != nil || library.Backlog.Items[0].PlayedAt != nil {
		t.Error("playedAt set outside played")
	}

	anonymous := getLibrary(t, ts, newClient(t), owner.self.Username).Played.Items[1]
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

func TestLibraryCapsShelvesButCountsEverything(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, libraryShelfCap+1)
	owner := signUp(t, ts, pool)
	_, err := pool.Exec(context.Background(),
		"insert into logs (user_id, game_id, status) select $1, id, 'backlog' from games where id > $2 and id <= $2 + $3",
		owner.self.ID, games[0].id-1, len(games))
	if err != nil {
		t.Fatal(err)
	}

	backlog := getLibrary(t, ts, newClient(t), owner.self.Username).Backlog

	if len(backlog.Items) != libraryShelfCap || backlog.Total != int64(libraryShelfCap+1) {
		t.Errorf("items = %d, total = %d", len(backlog.Items), backlog.Total)
	}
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
