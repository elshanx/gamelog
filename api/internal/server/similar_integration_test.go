package server

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func getSimilar(t *testing.T, client *http.Client, ts *httptest.Server, slug string) []int64 {
	t.Helper()
	resp := send(t, client, http.MethodGet, ts.URL+"/v1/games/"+slug+"/similar", nil)
	expectStatus(t, resp, http.StatusOK)
	var ids []int64
	for _, game := range decode[apitypes.GameList](t, resp).Games {
		ids = append(ids, game.ID)
	}
	return ids
}

type similarFixture struct {
	ts     *httptest.Server
	srv    *Server
	fake   *fakeIGDB
	source testGame
	first  testGame
	second testGame
}

func newSimilarFixture(t *testing.T) similarFixture {
	t.Helper()
	ts, srv, fake := startListTestApp(t)
	games := seedGames(t, srv.pool, 3)
	f := similarFixture{ts, srv, fake, games[0], games[1], games[2]}
	f.answer(func(body string) string {
		if strings.HasPrefix(body, "fields similar_games,collections;") {
			return fmt.Sprintf(`[{"similar_games":[%d,%d]}]`, f.first.id, f.second.id)
		}
		return fmt.Sprintf("[%s,%s]", igdbGameJSON(f.first.id, f.first.slug, "First"), igdbGameJSON(f.second.id, f.second.slug, "Second"))
	})
	return f
}

func (f similarFixture) answer(answer func(string) string) {
	f.fake.mu.Lock()
	defer f.fake.mu.Unlock()
	f.fake.answer = answer
}

func (f similarFixture) expire(t *testing.T) {
	t.Helper()
	age := fmt.Sprintf("%d seconds", int((gameCacheTTL + time.Minute).Seconds()))
	if _, err := f.srv.pool.Exec(context.Background(), "update game_lists set fetched_at = now() - $1::interval", age); err != nil {
		t.Fatalf("age list: %v", err)
	}
}

func TestSimilarGamesAreCached(t *testing.T) {
	f := newSimilarFixture(t)

	for range 2 {
		got := getSimilar(t, newClient(t), f.ts, f.source.slug)

		if !slices.Equal(got, []int64{f.first.id, f.second.id}) {
			t.Fatalf("ids = %v", got)
		}
	}

	if f.fake.callCount() != 2 {
		t.Errorf("igdb calls = %d, want 2", f.fake.callCount())
	}
}

func TestPlayedGamesComeLastForTheirPlayerOnly(t *testing.T) {
	for status, demoted := range map[string]bool{"played": true, "playing": true, "backlog": false} {
		t.Run(status, func(t *testing.T) {
			f := newSimilarFixture(t)
			user := signUp(t, f.ts, f.srv.pool)
			getSimilar(t, newClient(t), f.ts, f.source.slug)
			putLog(t, f.ts, user, f.first.slug, map[string]any{"status": status, "rating": nil, "review": ""})

			own := getSimilar(t, user.client, f.ts, f.source.slug)
			other := getSimilar(t, newClient(t), f.ts, f.source.slug)

			want := []int64{f.first.id, f.second.id}
			if !slices.Equal(other, want) {
				t.Errorf("anonymous ids = %v, want %v", other, want)
			}
			if demoted {
				slices.Reverse(want)
			}
			if !slices.Equal(own, want) {
				t.Errorf("player ids = %v, want %v", own, want)
			}
		})
	}
}

func TestNoSimilarGamesIsCached(t *testing.T) {
	f := newSimilarFixture(t)
	f.answer(func(body string) string {
		if strings.HasPrefix(body, "fields similar_games,collections;") {
			return `[{}]`
		}
		return `[]`
	})

	for range 2 {
		if got := getSimilar(t, newClient(t), f.ts, f.source.slug); len(got) != 0 {
			t.Errorf("ids = %v, want none", got)
		}
	}

	if f.fake.callCount() != 2 {
		t.Errorf("igdb calls = %d, want 2", f.fake.callCount())
	}
}

func TestStaleSimilarGamesAreServedWhileIGDBFails(t *testing.T) {
	f := newSimilarFixture(t)
	getSimilar(t, newClient(t), f.ts, f.source.slug)
	f.expire(t)
	f.answer(func(string) string { return `oops` })

	stale := getSimilar(t, newClient(t), f.ts, f.source.slug)
	eventually(t, "a failed refresh", func() bool {
		return f.srv.refreshFailures.blocked(listKey(f.srv.similarList(f.source.id).name))
	})

	if !slices.Equal(stale, []int64{f.first.id, f.second.id}) {
		t.Errorf("ids = %v", stale)
	}
}
