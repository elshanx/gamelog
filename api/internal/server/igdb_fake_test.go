package server

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgxpool"
)

type fakeIGDB struct {
	gate
	mu     sync.Mutex
	calls  int
	status int
	body   string
	ranks  string
	answer func(body string) string
}

func (f *fakeIGDB) respond(status int, body string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.status, f.body = status, body
}

func (f *fakeIGDB) callCount() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.calls
}

func (f *fakeIGDB) handleGames(w http.ResponseWriter, r *http.Request) {
	request, _ := io.ReadAll(r.Body)
	f.mu.Lock()
	f.calls++
	f.mu.Unlock()
	f.wait(r)

	f.mu.Lock()
	defer f.mu.Unlock()
	w.WriteHeader(f.status)
	if strings.HasSuffix(r.URL.Path, "popularity_primitives") {
		io.WriteString(w, f.ranks)
		return
	}
	if f.answer != nil {
		io.WriteString(w, f.answer(string(request)))
		return
	}
	io.WriteString(w, f.body)
}

func newGameTestApp(t *testing.T) (*httptest.Server, *pgxpool.Pool, *fakeIGDB) {
	t.Helper()
	ts, srv, fake := startGameTestApp(t)
	return ts, srv.pool, fake
}

func startGameTestApp(t *testing.T) (*httptest.Server, *Server, *fakeIGDB) {
	t.Helper()

	fake := &fakeIGDB{status: http.StatusOK, body: `[]`, ranks: `[]`}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /token", func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, `{"access_token":"token","expires_in":3600}`)
	})
	mux.HandleFunc("POST /v4/games", fake.handleGames)
	mux.HandleFunc("POST /v4/popularity_primitives", fake.handleGames)
	upstream := httptest.NewServer(mux)
	t.Cleanup(upstream.Close)

	ts, srv := startTestApp(t, igdb.NewClient("id", "secret", upstream.URL+"/token", upstream.URL+"/v4"))
	return ts, srv, fake
}

func uniqueGame(t *testing.T, pool *pgxpool.Pool) (id int64, slug string) {
	t.Helper()
	id = time.Now().UnixNano()
	slug = fmt.Sprintf("it-game-%d", id)
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "delete from games where id = $1", id); err != nil {
			t.Errorf("cleanup game: %v", err)
		}
	})
	return id, slug
}

func igdbGameJSON(id int64, slug, name string) string {
	return fmt.Sprintf(`{"id":%d,"name":%q,"slug":%q,"summary":"About %s.","cover":{"image_id":"abc"},"first_release_date":1431993600,"genres":[{"name":"RPG"}],"platforms":[{"name":"PC"},{"name":"PS4"}]}`, id, name, slug, name)
}

func ageFetchedAt(t *testing.T, pool *pgxpool.Pool, id int64, age time.Duration) {
	t.Helper()
	_, err := pool.Exec(context.Background(), "update games set fetched_at = now() - $2::interval where id = $1", id, fmt.Sprintf("%d seconds", int(age.Seconds())))
	if err != nil {
		t.Fatalf("age game: %v", err)
	}
}
