package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func myGames(t *testing.T, ts *httptest.Server, user testUser, query string) apitypes.GamePage {
	t.Helper()
	resp := send(t, user.client, http.MethodGet, ts.URL+"/v1/me/games?"+query, nil)
	expectStatus(t, resp, http.StatusOK)
	return decode[apitypes.GamePage](t, resp)
}

func TestBigLibraryIsPagedAndSearchable(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 260)
	owner, stranger := signUp(t, ts, pool), signUp(t, ts, pool)
	last := games[len(games)-1]
	if _, err := pool.Exec(context.Background(), "update games set name = 'Zz Pokémon Red', slug = 'zz-pokemon-red-' || $1::text where id = $1", last.id); err != nil {
		t.Fatal(err)
	}
	last.slug = "zz-pokemon-red-" + itoa(last.id)
	_, err := pool.Exec(context.Background(),
		"insert into logs (user_id, game_id, status) select $1, id, 'backlog' from games where id > $2 and id <= $2 + $3",
		owner.self.ID, games[0].id-1, len(games))
	if err != nil {
		t.Fatal(err)
	}

	first, sixth := myGames(t, ts, owner, ""), myGames(t, ts, owner, "page=6")
	if len(first.Games) != 48 || first.Total != 260 || len(sixth.Games) != 20 {
		t.Errorf("first = %d of %d, sixth = %d", len(first.Games), first.Total, len(sixth.Games))
	}
	for _, query := range []string{"pokemon", "POKÉMON", "  zz   pok", "pokemon red"} {
		found := myGames(t, ts, owner, "q="+url.QueryEscape(query))
		if found.Total != 1 || found.Games[0].Slug != last.slug {
			t.Errorf("%q = %+v", query, found)
		}
	}
	for _, query := range []string{"%", "_", "'; drop table logs; --"} {
		if found := myGames(t, ts, owner, "q="+url.QueryEscape(query)); found.Total != 0 {
			t.Errorf("%q matched %d games", query, found.Total)
		}
	}
	if mine := myGames(t, ts, stranger, ""); mine.Total != 0 || len(mine.Games) != 0 {
		t.Errorf("stranger sees %+v", mine)
	}

	resp := send(t, owner.client, http.MethodGet, ts.URL+"/v1/me/statuses?slug="+last.slug+"&slug=it-nothing", nil)
	expectStatus(t, resp, http.StatusOK)
	statuses := decode[apitypes.LogStatuses](t, resp).Statuses
	if len(statuses) != 1 || statuses[last.slug] != apitypes.Backlog {
		t.Errorf("statuses = %v", statuses)
	}

	for path, want := range map[string]int{
		"/v1/me/games?page=0":                              http.StatusBadRequest,
		"/v1/me/games?q=" + strings.Repeat("a", 101):       http.StatusBadRequest,
		"/v1/me/statuses":                                  http.StatusBadRequest,
		"/v1/me/statuses?" + strings.Repeat("slug=a&", 49): http.StatusBadRequest,
	} {
		expectStatus(t, send(t, owner.client, http.MethodGet, ts.URL+path, nil), want)
	}
	for _, path := range []string{"/v1/me/games", "/v1/me/statuses?slug=a"} {
		expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+path, nil), http.StatusUnauthorized)
	}
}
