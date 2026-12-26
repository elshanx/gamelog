package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func getShelf(t *testing.T, ts *httptest.Server, username, path string) apitypes.LibraryShelf {
	t.Helper()
	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/"+username+"/library/"+path, nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.LibraryShelf](t, resp)
}

func TestLibraryShelfSortsAndFilters(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 3)
	owner := signUp(t, ts, pool)
	for i, seed := range []struct {
		name, released string
	}{{"Celeste", "2018-01-25"}, {"abzu", "2016-08-02"}, {"Braid", ""}} {
		_, err := pool.Exec(context.Background(), "update games set name = $2, release_date = nullif($3, '')::date where id = $1", games[i].id, seed.name, seed.released)
		if err != nil {
			t.Fatal(err)
		}
	}
	celeste := putLog(t, ts, owner, games[0].slug, map[string]any{"status": "played", "rating": 6})
	abzu := putLog(t, ts, owner, games[1].slug, map[string]any{"status": "played"})
	braid := putLog(t, ts, owner, games[2].slug, map[string]any{"status": "played", "rating": 9})

	for query, want := range map[string][]int64{
		"played":                  {braid.ID, abzu.ID, celeste.ID},
		"played?sort=recent":      {braid.ID, abzu.ID, celeste.ID},
		"played?sort=rating":      {braid.ID, celeste.ID, abzu.ID},
		"played?sort=released":    {celeste.ID, abzu.ID, braid.ID},
		"played?sort=title":       {abzu.ID, braid.ID, celeste.ID},
		"played?rating=6":         {celeste.ID},
		"backlog":                 {},
		"played?page=2":           {},
		"played?rating=9&page=1":  {braid.ID},
		"played?sort=title&page=": {abzu.ID, braid.ID, celeste.ID},
	} {
		got := getShelf(t, ts, owner.self.Username, query)
		total := int64(len(want))
		if query == "played?page=2" {
			total = 3
		}
		if !slices.Equal(logIDs(got.Items), want) || got.Total != total {
			t.Errorf("%s = %v (total %d), want %v (total %d)", query, logIDs(got.Items), got.Total, want, total)
		}
	}
}

func TestLibraryShelfPages(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, shelfPageSize+2)
	owner := signUp(t, ts, pool)
	_, err := pool.Exec(context.Background(),
		"insert into logs (user_id, game_id, status) select $1, id, 'backlog' from games where id > $2 and id <= $2 + $3",
		owner.self.ID, games[0].id-1, len(games))
	if err != nil {
		t.Fatal(err)
	}

	first := getShelf(t, ts, owner.self.Username, "backlog?sort=title")
	second := getShelf(t, ts, owner.self.Username, "backlog?sort=title&page=2")

	ids := append(logIDs(first.Items), logIDs(second.Items)...)
	slices.Sort(ids)
	if len(first.Items) != shelfPageSize || len(second.Items) != 2 || len(slices.Compact(ids)) != len(games) {
		t.Errorf("pages = %d and %d items, %d distinct", len(first.Items), len(second.Items), len(slices.Compact(ids)))
	}
	if first.Total != int64(len(games)) || second.Total != int64(len(games)) {
		t.Errorf("totals = %d, %d", first.Total, second.Total)
	}
}

func TestLibraryShelfRejectsBadQueries(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	owner := signUp(t, ts, pool)
	base := ts.URL + "/v1/users/" + owner.self.Username + "/library/"

	for path, code := range map[string]string{
		"wishlist":          "invalid_status",
		"played?sort=price": "invalid_sort",
		"played?rating=11":  "invalid_rating",
		"played?rating=x":   "invalid_rating",
		"played?page=0":     "invalid_page",
		"played?page=10001": "invalid_page",
	} {
		resp := send(t, newClient(t), http.MethodGet, base+path, nil)
		expectStatus(t, resp, http.StatusBadRequest)
		if got := errorCode(t, resp); got != code {
			t.Errorf("%s: code = %q, want %q", path, got, code)
		}
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/it_nobody/library/played", nil), http.StatusNotFound)
}

func TestGameLogsOfFollowedPlayers(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	game := seedGames(t, pool, 1)[0]
	viewer, friend, stranger := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	liked := putLog(t, ts, friend, game.slug, map[string]any{"status": "played", "rating": 8})
	putLog(t, ts, stranger, game.slug, map[string]any{"status": "played", "rating": 2})
	expectStatus(t, send(t, viewer.client, http.MethodPut, ts.URL+"/v1/users/"+friend.self.Username+"/follow", nil), http.StatusNoContent)
	url := ts.URL + "/v1/games/" + game.slug + "/logs?following=true"

	resp := send(t, viewer.client, http.MethodGet, url, nil)
	expectStatus(t, resp, http.StatusOK)

	if got := logIDs(decode[apitypes.LogPage](t, resp).Items); !slices.Equal(got, []int64{liked.ID}) {
		t.Errorf("followed logs = %v, want [%d]", got, liked.ID)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, url, nil), http.StatusUnauthorized)
}
