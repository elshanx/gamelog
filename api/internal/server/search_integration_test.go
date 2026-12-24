package server

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"slices"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

func storeGame(t *testing.T, pool *pgxpool.Pool, slug, name string) {
	t.Helper()
	id := time.Now().UnixNano()
	t.Cleanup(func() { pool.Exec(context.Background(), "delete from games where id = $1", id) })
	if _, err := pool.Exec(context.Background(), "insert into games (id, slug, name) values ($1, $2, $3)", id, slug, name); err != nil {
		t.Fatalf("store game: %v", err)
	}
}

func searchNames(t *testing.T, ts *httptest.Server, query string, status int) []string {
	t.Helper()
	resp := send(t, newClient(t), http.MethodGet, ts.URL+"/v1/games/search?q="+url.QueryEscape(query), nil)
	expectStatus(t, resp, status)
	var names []string
	for _, game := range decode[apitypes.GameSearchResult](t, resp).Games {
		names = append(names, game.Name)
	}
	return names
}

func TestSearchFallsBackToStoredGames(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	token := fmt.Sprintf("zq%d", time.Now().UnixNano())
	storeGame(t, pool, token+"-alpha", token+" Alpha")
	storeGame(t, pool, token+"-beta", token+" Beta")
	storeGame(t, pool, "the-"+token+"-gamma", "The "+token+" Gamma")
	storeGame(t, pool, token+"-retired~1", token+" Retired")
	user := signUp(t, ts, pool)
	for _, slug := range []string{token + "-beta", "the-" + token + "-gamma"} {
		putLog(t, ts, user, slug, apitypes.LogInput{Status: apitypes.Played})
	}
	fake.respond(http.StatusInternalServerError, `oops`)

	got := searchNames(t, ts, token, http.StatusOK)

	want := []string{token + " Beta", token + " Alpha", "The " + token + " Gamma"}
	if !slices.Equal(got, want) {
		t.Errorf("names = %q, want %q", got, want)
	}
	searchNames(t, ts, token+"none", http.StatusBadGateway)
}

func TestStoredSearchForgivesPunctuationButNotWildcards(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	token := fmt.Sprintf("zq%d", time.Now().UnixNano())
	name := "Pokémon " + token + ": Rum'ble"
	storeGame(t, pool, "pokemon-"+token+"-rumble", name)
	fake.respond(http.StatusInternalServerError, `oops`)

	for _, query := range []string{"pokemon " + token, "pokemon" + token, token + " rumble", "Pokémon " + token + ": rum'ble"} {
		if got := searchNames(t, ts, query, http.StatusOK); !slices.Equal(got, []string{name}) {
			t.Errorf("search %q = %q, want %q", query, got, name)
		}
	}
	for _, query := range []string{"pokémon_" + token, "pokémon%ble", "mon" + token} {
		searchNames(t, ts, query, http.StatusBadGateway)
	}
}

func TestSlowSearchIsAnsweredWithinItsBudget(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	srv.searchBudget = 200 * time.Millisecond
	token := fmt.Sprintf("zq%d", time.Now().UnixNano())
	storeGame(t, srv.pool, token, token)
	fake.hold(t)

	start := time.Now()
	got := searchNames(t, ts, token, http.StatusOK)
	searchNames(t, ts, token+"none", http.StatusBadGateway)

	if took := time.Since(start); took > 2*time.Second || !slices.Equal(got, []string{token}) {
		t.Errorf("took %v with names %q", took, got)
	}
}

func TestSearchSaveOutlivesTheBudget(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	srv.searchBudget = 500 * time.Millisecond
	id, slug := uniqueGame(t, srv.pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Late")+"]")
	ctx := context.Background()
	tx, err := srv.pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, "select pg_advisory_xact_lock(hashtext('games'))"); err != nil {
		t.Fatal(err)
	}

	status := make(chan int)
	client := newClient(t)
	go func() { status <- statusOf(ctx, client, ts.URL+"/v1/games/search?q=late") }()
	time.Sleep(time.Second)
	if err := tx.Rollback(ctx); err != nil {
		t.Fatal(err)
	}

	if got := <-status; got != http.StatusOK {
		t.Errorf("status = %d, want 200", got)
	}
	var saved bool
	if err := srv.pool.QueryRow(ctx, "select exists (select 1 from games where id = $1)", id).Scan(&saved); err != nil || !saved {
		t.Errorf("saved = %v, err = %v", saved, err)
	}
}
