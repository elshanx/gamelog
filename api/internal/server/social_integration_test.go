package server

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

var userSequence atomic.Int64

type testUser struct {
	client *http.Client
	self   apitypes.User
}

type testGame struct {
	id   int64
	slug string
}

func signUp(t *testing.T, ts *httptest.Server, pool *pgxpool.Pool) testUser {
	t.Helper()
	username := fmt.Sprintf("it_%d_%d", time.Now().UnixNano(), userSequence.Add(1))
	client := newClient(t)
	resp := send(t, client, http.MethodPost, ts.URL+"/v1/auth/signup", apitypes.SignupInput{
		Username: username,
		Email:    username + "@example.com",
		Password: "correct-horse-battery",
	})
	expectStatus(t, resp, http.StatusCreated)
	self := decode[apitypes.User](t, resp)
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "delete from users where id = $1", self.ID); err != nil {
			t.Errorf("cleanup user: %v", err)
		}
	})
	return testUser{client: client, self: self}
}

func seedGames(t *testing.T, pool *pgxpool.Pool, count int) []testGame {
	t.Helper()
	base := time.Now().UnixNano()
	_, err := pool.Exec(context.Background(),
		"insert into games (id, slug, name) select $1::bigint + g, 'it-seed-' || $1::bigint || '-' || g, 'Seed ' || g from generate_series(1, $2::int) g",
		base, count)
	if err != nil {
		t.Fatalf("seed games: %v", err)
	}
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "delete from games where id > $1 and id <= $1 + $2", base, count); err != nil {
			t.Errorf("cleanup games: %v", err)
		}
	})

	games := make([]testGame, count)
	for i := range games {
		id := base + int64(i) + 1
		games[i] = testGame{id: id, slug: fmt.Sprintf("it-seed-%d-%d", base, i+1)}
	}
	return games
}

func putLog(t *testing.T, ts *httptest.Server, user testUser, slug string, body any) apitypes.Log {
	t.Helper()
	resp := send(t, user.client, http.MethodPut, ts.URL+"/v1/games/"+slug+"/log", body)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.Log](t, resp)
}

func ptr[T any](value T) *T {
	return &value
}

func errorCode(t *testing.T, resp *http.Response) string {
	t.Helper()
	return decode[apitypes.ErrorBody](t, resp).Error.Code
}

func readBody(t *testing.T, resp *http.Response) string {
	t.Helper()
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatal(err)
	}
	return string(body)
}

func logIDs(items []apitypes.Log) []int64 {
	ids := make([]int64, len(items))
	for i, item := range items {
		ids[i] = item.ID
	}
	return ids
}

func TestLogUpsertFetchesUncachedGameAndUpdatesInPlace(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Fresh")+"]")
	user := signUp(t, ts, pool)

	created := putLog(t, ts, user, slug, map[string]any{"status": "playing", "rating": 7, "review": "Great so far"})
	if created.Status != "playing" || created.Rating == nil || *created.Rating != 7 || created.Review != "Great so far" {
		t.Errorf("created = %+v", created)
	}
	if created.User.ID != user.self.ID || created.Game.ID != id || created.Game.Name != "Fresh" || created.LikeCount != 0 || created.LikedByViewer {
		t.Errorf("created relations = %+v", created)
	}

	updated := putLog(t, ts, user, slug, map[string]any{"status": "played", "rating": nil, "review": ""})
	if updated.ID != created.ID || updated.Status != "played" || updated.Rating != nil || updated.Review != "" {
		t.Errorf("updated = %+v", updated)
	}
	if !updated.CreatedAt.Equal(created.CreatedAt) || !updated.UpdatedAt.After(created.UpdatedAt) {
		t.Errorf("timestamps created %v/%v updated %v/%v", created.CreatedAt, updated.CreatedAt, created.UpdatedAt, updated.UpdatedAt)
	}

	resp := send(t, user.client, http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	game := decode[apitypes.Game](t, resp)
	if game.ViewerLog == nil || game.ViewerLog.ID != created.ID || game.Stats.LogCount != 1 || game.Stats.RatingCount != 0 || game.Stats.AverageRating != nil {
		t.Errorf("game = %+v", game)
	}

	expectStatus(t, send(t, user.client, http.MethodDelete, ts.URL+"/v1/games/"+slug+"/log", nil), http.StatusNoContent)
	resp = send(t, user.client, http.MethodDelete, ts.URL+"/v1/games/"+slug+"/log", nil)
	expectStatus(t, resp, http.StatusNotFound)
	if got := errorCode(t, resp); got != "not_found" {
		t.Errorf("error code = %q, want not_found", got)
	}

	resp = send(t, user.client, http.MethodGet, ts.URL+"/v1/games/"+slug, nil)
	expectStatus(t, resp, http.StatusOK)
	if game := decode[apitypes.Game](t, resp); game.ViewerLog != nil || game.Stats.LogCount != 0 {
		t.Errorf("game after delete = %+v", game)
	}
}

func TestPutLogValidationAndAuth(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	games := seedGames(t, pool, 1)
	user := signUp(t, ts, pool)
	url := ts.URL + "/v1/games/" + games[0].slug + "/log"

	tests := map[string]map[string]any{
		"unknown status":  {"status": "finished", "rating": nil, "review": ""},
		"missing status":  {"rating": 5, "review": ""},
		"rating zero":     {"status": "played", "rating": 0, "review": ""},
		"rating eleven":   {"status": "played", "rating": 11, "review": ""},
		"review too long": {"status": "played", "rating": nil, "review": strings.Repeat("ü", 10001)},
	}
	for name, body := range tests {
		t.Run(name, func(t *testing.T) {
			resp := send(t, user.client, http.MethodPut, url, body)
			expectStatus(t, resp, http.StatusBadRequest)
			if got := errorCode(t, resp); got != "invalid_log" {
				t.Errorf("error code = %q, want invalid_log", got)
			}
		})
	}

	for _, rating := range []int{1, 10} {
		if got := putLog(t, ts, user, games[0].slug, map[string]any{"status": "played", "rating": rating, "review": strings.Repeat("ü", 10000)}); got.Rating == nil || int(*got.Rating) != rating {
			t.Errorf("rating = %v, want %d", got.Rating, rating)
		}
	}

	resp := send(t, user.client, http.MethodPut, url, `{"status":"played","extra":1}`)
	expectStatus(t, resp, http.StatusBadRequest)

	anonymous := newClient(t)
	expectStatus(t, send(t, anonymous, http.MethodPut, url, map[string]any{"status": "played"}), http.StatusUnauthorized)
	expectStatus(t, send(t, anonymous, http.MethodDelete, url, nil), http.StatusUnauthorized)

	fake.respond(http.StatusOK, `[]`)
	resp = send(t, user.client, http.MethodPut, ts.URL+"/v1/games/it-no-such-game/log", map[string]any{"status": "played", "rating": nil, "review": ""})
	expectStatus(t, resp, http.StatusNotFound)
}

func TestGameStatsAndPublicLogs(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]

	withRating := func(rating int) map[string]any {
		return map[string]any{"status": "played", "rating": rating, "review": ""}
	}
	putLog(t, ts, signUp(t, ts, pool), game.slug, withRating(3))
	putLog(t, ts, signUp(t, ts, pool), game.slug, withRating(4))
	putLog(t, ts, signUp(t, ts, pool), game.slug, withRating(4))
	putLog(t, ts, signUp(t, ts, pool), game.slug, map[string]any{"status": "backlog", "rating": nil, "review": ""})
	reviewer := signUp(t, ts, pool)
	putLog(t, ts, reviewer, game.slug, map[string]any{"status": "playing", "rating": nil, "review": "Only words"})

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+game.slug, nil)
	expectStatus(t, resp, http.StatusOK)
	detail := decode[apitypes.Game](t, resp)
	if detail.Stats.AverageRating == nil || *detail.Stats.AverageRating != 3.7 || detail.Stats.RatingCount != 3 || detail.Stats.LogCount != 5 {
		t.Errorf("stats = %+v", detail.Stats)
	}
	if want := []int64{0, 0, 1, 2, 0, 0, 0, 0, 0, 0}; !slices.Equal(detail.Stats.Ratings, want) {
		t.Errorf("ratings = %v, want %v", detail.Stats.Ratings, want)
	}
	if detail.ViewerLog != nil {
		t.Errorf("anonymous viewerLog = %+v, want nil", detail.ViewerLog)
	}

	resp = send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/"+game.slug+"/logs", nil)
	expectStatus(t, resp, http.StatusOK)
	logs := decode[apitypes.LogPage](t, resp)
	if len(logs.Items) != 4 || logs.NextCursor != nil {
		t.Fatalf("logs = %d items, cursor %v; want 4 items, no cursor", len(logs.Items), logs.NextCursor)
	}
	if logs.Items[0].User.ID != reviewer.self.ID {
		t.Errorf("newest log user = %d, want %d", logs.Items[0].User.ID, reviewer.self.ID)
	}
	for _, item := range logs.Items {
		if item.Rating == nil && item.Review == "" {
			t.Errorf("unrated, unreviewed log listed: %+v", item)
		}
	}

	resp = send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/it-no-such-game/logs", nil)
	expectStatus(t, resp, http.StatusNotFound)
}

func TestLikesAreIdempotentAndCounted(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	author, fan, other := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	entry := putLog(t, ts, author, game.slug, map[string]any{"status": "played", "rating": 9, "review": "Loved it"})
	likeURL := fmt.Sprintf("%s/v1/logs/%d/like", ts.URL, entry.ID)

	listed := func(user testUser) apitypes.Log {
		t.Helper()
		resp := send(t, user.client, http.MethodGet, ts.URL+"/v1/games/"+game.slug+"/logs", nil)
		expectStatus(t, resp, http.StatusOK)
		items := decode[apitypes.LogPage](t, resp).Items
		if len(items) != 1 {
			t.Fatalf("len(items) = %d, want 1", len(items))
		}
		return items[0]
	}

	for range 2 {
		expectStatus(t, send(t, fan.client, http.MethodPut, likeURL, nil), http.StatusNoContent)
	}
	if got := listed(fan); got.LikeCount != 1 || !got.LikedByViewer {
		t.Errorf("fan view = likes %d liked %v, want 1 true", got.LikeCount, got.LikedByViewer)
	}
	if got := listed(other); got.LikeCount != 1 || got.LikedByViewer {
		t.Errorf("other view = likes %d liked %v, want 1 false", got.LikeCount, got.LikedByViewer)
	}
	if got := listed(testUser{client: newClient(t)}); got.LikeCount != 1 || got.LikedByViewer {
		t.Errorf("anonymous view = likes %d liked %v, want 1 false", got.LikeCount, got.LikedByViewer)
	}

	expectStatus(t, send(t, other.client, http.MethodPut, likeURL, nil), http.StatusNoContent)
	if got := listed(fan); got.LikeCount != 2 {
		t.Errorf("likeCount = %d, want 2", got.LikeCount)
	}

	for range 2 {
		expectStatus(t, send(t, fan.client, http.MethodDelete, likeURL, nil), http.StatusNoContent)
	}
	if got := listed(fan); got.LikeCount != 1 || got.LikedByViewer {
		t.Errorf("after unlike = likes %d liked %v, want 1 false", got.LikeCount, got.LikedByViewer)
	}

	expectStatus(t, send(t, newClient(t), http.MethodPut, likeURL, nil), http.StatusUnauthorized)
	expectStatus(t, send(t, newClient(t), http.MethodDelete, likeURL, nil), http.StatusUnauthorized)
	for _, method := range []string{http.MethodPut, http.MethodDelete} {
		for _, id := range []string{"999999999999", "abc"} {
			resp := send(t, fan.client, method, ts.URL+"/v1/logs/"+id+"/like", nil)
			expectStatus(t, resp, http.StatusNotFound)
		}
	}
}

func TestFollowAndProfile(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	alice, bob := signUp(t, ts, pool), signUp(t, ts, pool)
	putLog(t, ts, alice, game.slug, map[string]any{"status": "played", "rating": nil, "review": ""})
	followURL := ts.URL + "/v1/users/" + alice.self.Username + "/follow"
	profileURL := ts.URL + "/v1/users/" + alice.self.Username

	profileAs := func(client *http.Client) apitypes.Profile {
		t.Helper()
		resp := send(t, client, http.MethodGet, profileURL, nil)
		expectStatus(t, resp, http.StatusOK)
		return decode[apitypes.Profile](t, resp)
	}

	for range 2 {
		expectStatus(t, send(t, bob.client, http.MethodPut, followURL, nil), http.StatusNoContent)
	}
	if got := profileAs(bob.client); got.FollowerCount != 1 || got.FollowingCount != 0 || got.LogCount != 1 || got.PlayedCount != 1 || got.PlayingCount != 0 || got.BacklogCount != 0 || !got.ViewerFollows || got.User.ID != alice.self.ID {
		t.Errorf("profile as bob = %+v", got)
	}
	if got := profileAs(alice.client); got.ViewerFollows {
		t.Errorf("alice follows herself: %+v", got)
	}
	if got := profileAs(newClient(t)); got.ViewerFollows || got.FollowerCount != 1 {
		t.Errorf("anonymous profile = %+v", got)
	}

	bobProfile := send(t, bob.client, http.MethodGet, ts.URL+"/v1/users/"+strings.ToUpper(bob.self.Username), nil)
	expectStatus(t, bobProfile, http.StatusOK)
	if got := decode[apitypes.Profile](t, bobProfile); got.FollowingCount != 1 || got.User.ID != bob.self.ID {
		t.Errorf("bob profile = %+v", got)
	}

	resp := send(t, alice.client, http.MethodPut, followURL, nil)
	expectStatus(t, resp, http.StatusBadRequest)
	if got := errorCode(t, resp); got != "invalid_follow" {
		t.Errorf("error code = %q, want invalid_follow", got)
	}

	for range 2 {
		expectStatus(t, send(t, bob.client, http.MethodDelete, followURL, nil), http.StatusNoContent)
	}
	if got := profileAs(bob.client); got.FollowerCount != 0 || got.ViewerFollows {
		t.Errorf("profile after unfollow = %+v", got)
	}

	expectStatus(t, send(t, newClient(t), http.MethodPut, followURL, nil), http.StatusUnauthorized)
	expectStatus(t, send(t, newClient(t), http.MethodDelete, followURL, nil), http.StatusUnauthorized)
	for _, method := range []string{http.MethodPut, http.MethodDelete} {
		expectStatus(t, send(t, bob.client, method, ts.URL+"/v1/users/it_nobody_here/follow", nil), http.StatusNotFound)
	}
	resp = send(t, bob.client, http.MethodGet, ts.URL+"/v1/users/it_nobody_here", nil)
	expectStatus(t, resp, http.StatusNotFound)
	if got := errorCode(t, resp); got != "not_found" {
		t.Errorf("error code = %q, want not_found", got)
	}
}

func TestPublicJSONNeverContainsEmail(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	user := signUp(t, ts, pool)
	putLog(t, ts, user, game.slug, map[string]any{"status": "played", "rating": 8, "review": "Nice"})

	for _, path := range []string{
		"/v1/users/" + user.self.Username,
		"/v1/users/" + user.self.Username + "/logs",
		"/v1/games/" + game.slug + "/logs",
		"/v1/games/" + game.slug,
	} {
		resp := send(t, user.client, http.MethodGet, ts.URL+path, nil)
		expectStatus(t, resp, http.StatusOK)
		body := readBody(t, resp)
		if strings.Contains(strings.ToLower(body), "email") || strings.Contains(body, user.self.Email) {
			t.Errorf("%s leaks email: %s", path, body)
		}
	}

	resp := send(t, user.client, http.MethodGet, ts.URL+"/v1/me", nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.User](t, resp); got.Email != user.self.Email {
		t.Errorf("/v1/me email = %q, want %q", got.Email, user.self.Email)
	}
}

func TestFeedContainsOnlyFollowedUsersLogs(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 2)
	viewer, followed, stranger := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	feedURL := ts.URL + "/v1/feed"

	older := putLog(t, ts, followed, games[0].slug, map[string]any{"status": "played", "rating": 5, "review": ""})
	newer := putLog(t, ts, followed, games[1].slug, map[string]any{"status": "played", "rating": 6, "review": ""})
	putLog(t, ts, stranger, games[0].slug, map[string]any{"status": "played", "rating": 9, "review": ""})
	putLog(t, ts, viewer, games[0].slug, map[string]any{"status": "played", "rating": 9, "review": ""})

	feed := func() []int64 {
		t.Helper()
		resp := send(t, viewer.client, http.MethodGet, feedURL, nil)
		expectStatus(t, resp, http.StatusOK)
		return logIDs(decode[apitypes.LogPage](t, resp).Items)
	}

	if got := feed(); len(got) != 0 {
		t.Errorf("feed before following = %v, want empty", got)
	}
	resp := send(t, viewer.client, http.MethodGet, feedURL, nil)
	if body := readBody(t, resp); !strings.Contains(body, `"items":[]`) || !strings.Contains(body, `"nextCursor":null`) {
		t.Errorf("empty feed body = %s", body)
	}

	expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+followed.self.Username+"/follow", nil), http.StatusNoContent)
	if got, want := feed(), []int64{newer.ID, older.ID}; !slices.Equal(got, want) {
		t.Errorf("feed = %v, want %v", got, want)
	}

	putLog(t, ts, followed, games[0].slug, map[string]any{"status": "played", "rating": 5, "review": "Bumped"})
	if got, want := feed(), []int64{older.ID, newer.ID}; !slices.Equal(got, want) {
		t.Errorf("feed after update = %v, want %v", got, want)
	}

	expectStatus(t, send(t, newClient(t), http.MethodGet, feedURL, nil), http.StatusUnauthorized)
}

func TestPaginationAcrossPages(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	const total = 45
	games := seedGames(t, pool, total)
	author, viewer := signUp(t, ts, pool), signUp(t, ts, pool)

	_, err := pool.Exec(context.Background(),
		`insert into logs (user_id, game_id, status, rating, updated_at)
		 select $1, g.id, case when g.id % 3 = 0 then 'backlog' else 'played' end, 5, timestamptz '2026-01-01' + (row_number() over (order by g.id) / 3) * interval '1 minute'
		 from games g where g.id >= $2 and g.id <= $3`,
		author.self.ID, games[0].id, games[total-1].id)
	if err != nil {
		t.Fatalf("seed logs: %v", err)
	}
	rows, err := pool.Query(context.Background(), "select id from logs where user_id = $1 order by updated_at desc, id desc", author.self.ID)
	if err != nil {
		t.Fatal(err)
	}
	var want []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			t.Fatal(err)
		}
		want = append(want, id)
	}
	rows.Close()
	if len(want) != total {
		t.Fatalf("seeded %d logs, want %d", len(want), total)
	}

	expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+author.self.Username+"/follow", nil), http.StatusNoContent)

	walk := func(client *http.Client, path string) (ids []int64, pageSizes []int) {
		t.Helper()
		cursor := ""
		for range 10 {
			resp := send(t, client, http.MethodGet, ts.URL+path+"?cursor="+url.QueryEscape(cursor), nil)
			expectStatus(t, resp, http.StatusOK)
			result := decode[apitypes.LogPage](t, resp)
			ids = append(ids, logIDs(result.Items)...)
			pageSizes = append(pageSizes, len(result.Items))
			if result.NextCursor == nil {
				return ids, pageSizes
			}
			cursor = *result.NextCursor
		}
		t.Fatalf("%s did not terminate", path)
		return nil, nil
	}

	for name, path := range map[string]string{
		"diary": "/v1/users/" + author.self.Username + "/logs",
		"feed":  "/v1/feed",
	} {
		t.Run(name, func(t *testing.T) {
			ids, sizes := walk(viewer.client, path)
			if !slices.Equal(ids, want) {
				t.Errorf("ids = %v, want %v", ids, want)
			}
			if !slices.Equal(sizes, []int{20, 20, 5}) {
				t.Errorf("page sizes = %v, want [20 20 5]", sizes)
			}
		})
	}

	t.Run("exactly one full page has no cursor", func(t *testing.T) {
		_, err := pool.Exec(context.Background(), "delete from logs where id = any($1)", want[20:])
		if err != nil {
			t.Fatal(err)
		}
		_, sizes := walk(viewer.client, "/v1/users/"+author.self.Username+"/logs")
		if !slices.Equal(sizes, []int{20}) {
			t.Errorf("page sizes = %v, want [20]", sizes)
		}
	})

	t.Run("invalid cursor", func(t *testing.T) {
		for _, path := range []string{"/v1/feed", "/v1/users/" + author.self.Username + "/logs", "/v1/games/" + games[0].slug + "/logs"} {
			for _, cursor := range []string{"garbage", "!!!", "MTIz"} {
				resp := send(t, viewer.client, http.MethodGet, ts.URL+path+"?cursor="+cursor, nil)
				expectStatus(t, resp, http.StatusBadRequest)
				if got := errorCode(t, resp); got != "invalid_cursor" {
					t.Errorf("%s cursor %q: error code = %q, want invalid_cursor", path, cursor, got)
				}
			}
		}
	})
}

func TestDiaryStatusFilter(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 3)
	user := signUp(t, ts, pool)
	for i, status := range []string{"played", "backlog", "backlog"} {
		putLog(t, ts, user, games[i].slug, map[string]any{"status": status, "rating": nil, "review": ""})
	}

	count := func(query string) int {
		t.Helper()
		resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/"+user.self.Username+"/logs"+query, nil)
		expectStatus(t, resp, http.StatusOK)
		return len(decode[apitypes.LogPage](t, resp).Items)
	}
	if got := count(""); got != 3 {
		t.Errorf("all = %d, want 3", got)
	}
	if got := count("?status=backlog"); got != 2 {
		t.Errorf("backlog = %d, want 2", got)
	}
	if got := count("?status=playing"); got != 0 {
		t.Errorf("playing = %d, want 0", got)
	}

	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/"+user.self.Username+"/logs?status=bogus", nil)
	expectStatus(t, resp, http.StatusBadRequest)
	if got := errorCode(t, resp); got != "invalid_status" {
		t.Errorf("error code = %q, want invalid_status", got)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/it_nobody_here/logs", nil), http.StatusNotFound)
}

func TestOptionalAuthIgnoresBadSession(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	user := signUp(t, ts, pool)
	putLog(t, ts, user, game.slug, map[string]any{"status": "played", "rating": nil, "review": ""})

	req, err := http.NewRequest(http.MethodGet, ts.URL+"/v1/games/"+game.slug, nil)
	if err != nil {
		t.Fatal(err)
	}
	req.AddCookie(&http.Cookie{Name: "session", Value: "not-a-real-session"})
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.Game](t, resp); got.ViewerLog != nil {
		t.Errorf("viewerLog = %+v, want nil", got.ViewerLog)
	}
}

func TestPatchMe(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	user := signUp(t, ts, pool)
	url := ts.URL + "/v1/me"

	resp := send(t, user.client, http.MethodPatch, url, map[string]any{"displayName": "  New Name  ", "bio": "Hello there"})
	expectStatus(t, resp, http.StatusOK)
	got := decode[apitypes.User](t, resp)
	if got.DisplayName != "New Name" || got.Bio != "Hello there" || got.Email != user.self.Email {
		t.Errorf("patched = %+v", got)
	}

	resp = send(t, user.client, http.MethodPatch, url, map[string]any{"bio": ""})
	expectStatus(t, resp, http.StatusOK)
	got = decode[apitypes.User](t, resp)
	if got.DisplayName != "New Name" || got.Bio != "" {
		t.Errorf("partial patch = %+v", got)
	}

	resp = send(t, user.client, http.MethodGet, url, nil)
	expectStatus(t, resp, http.StatusOK)
	if got := decode[apitypes.User](t, resp); got.DisplayName != "New Name" {
		t.Errorf("/v1/me = %+v", got)
	}

	for name, body := range map[string]map[string]any{
		"blank name":    {"displayName": "   "},
		"long name":     {"displayName": strings.Repeat("a", 51)},
		"long bio":      {"bio": strings.Repeat("ü", 301)},
		"unknown field": {"email": "x@example.com"},
	} {
		t.Run(name, func(t *testing.T) {
			expectStatus(t, send(t, user.client, http.MethodPatch, url, body), http.StatusBadRequest)
		})
	}
	resp = send(t, user.client, http.MethodPatch, url, map[string]any{"displayName": strings.Repeat("ü", 50), "bio": strings.Repeat("ü", 300)})
	expectStatus(t, resp, http.StatusOK)

	expectStatus(t, send(t, newClient(t), http.MethodPatch, url, map[string]any{"bio": "x"}), http.StatusUnauthorized)
}
