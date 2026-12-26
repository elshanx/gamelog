package igdb

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"
)

type fakeUpstream struct {
	mu            sync.Mutex
	tokenRequests int
	expiresIn     int
	apiBodies     []string
	apiTokens     []string
	apiClientIDs  []string
	apiResponses  []fakeResponse
}

type fakeResponse struct {
	status int
	body   string
}

func newFakeUpstream(t *testing.T, responses ...fakeResponse) (*fakeUpstream, *Client) {
	t.Helper()

	upstream := &fakeUpstream{expiresIn: 3600, apiResponses: responses}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /token", upstream.handleToken)
	mux.HandleFunc("POST /v4/games", upstream.handleGames)
	mux.HandleFunc("POST /v4/popularity_primitives", upstream.handleGames)
	ts := httptest.NewServer(mux)
	t.Cleanup(ts.Close)

	return upstream, NewClient("client-id", "client-secret", ts.URL+"/token", ts.URL+"/v4")
}

func (u *fakeUpstream) handleToken(w http.ResponseWriter, r *http.Request) {
	u.mu.Lock()
	defer u.mu.Unlock()
	u.tokenRequests++

	if err := r.ParseForm(); err != nil ||
		r.PostForm.Get("client_id") != "client-id" ||
		r.PostForm.Get("client_secret") != "client-secret" ||
		r.PostForm.Get("grant_type") != "client_credentials" {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	fmt.Fprintf(w, `{"access_token":"token-%d","expires_in":%d,"token_type":"bearer"}`, u.tokenRequests, u.expiresIn)
}

func (u *fakeUpstream) handleGames(w http.ResponseWriter, r *http.Request) {
	u.mu.Lock()
	defer u.mu.Unlock()

	body, _ := io.ReadAll(r.Body)
	u.apiBodies = append(u.apiBodies, string(body))
	u.apiTokens = append(u.apiTokens, strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))
	u.apiClientIDs = append(u.apiClientIDs, r.Header.Get("Client-ID"))

	response := fakeResponse{status: http.StatusOK, body: `[]`}
	if len(u.apiResponses) > 0 {
		response, u.apiResponses = u.apiResponses[0], u.apiResponses[1:]
	}
	w.WriteHeader(response.status)
	io.WriteString(w, response.body)
}

func TestSearchMapsGames(t *testing.T) {
	_, client := newFakeUpstream(t, fakeResponse{http.StatusOK, `[
		{"id":1942,"name":"The Witcher 3","slug":"the-witcher-3","summary":"RPG.","cover":{"image_id":"co1wyy"},"first_release_date":1431993600,"genres":[{"name":"RPG"},{"name":"Adventure"}],"platforms":[{"name":"PC"}]},
		{"id":7,"name":"Bare","slug":"bare"}
	]`})

	games, err := client.Search(context.Background(), "witcher")
	if err != nil {
		t.Fatal(err)
	}
	if len(games) != 2 {
		t.Fatalf("len(games) = %d, want 2", len(games))
	}

	full := games[0]
	if full.ID != 1942 || full.Slug != "the-witcher-3" || full.Name != "The Witcher 3" || full.Summary != "RPG." {
		t.Errorf("full game = %+v", full)
	}
	if want := "https://images.igdb.com/igdb/image/upload/t_cover_big/co1wyy.jpg"; full.CoverURL != want {
		t.Errorf("CoverURL = %q, want %q", full.CoverURL, want)
	}
	if full.ReleaseDate == nil || full.ReleaseDate.Format("2006-01-02") != "2015-05-19" {
		t.Errorf("ReleaseDate = %v, want 2015-05-19", full.ReleaseDate)
	}
	if strings.Join(full.Genres, ",") != "RPG,Adventure" || strings.Join(full.Platforms, ",") != "PC" {
		t.Errorf("genres = %v, platforms = %v", full.Genres, full.Platforms)
	}

	bare := games[1]
	if bare.CoverURL != "" || bare.ReleaseDate != nil || bare.Genres == nil || bare.Platforms == nil {
		t.Errorf("bare game = %+v", bare)
	}
}

func TestSearchRequestShape(t *testing.T) {
	upstream, client := newFakeUpstream(t)

	if _, err := client.Search(context.Background(), "zelda"); err != nil {
		t.Fatal(err)
	}

	body := upstream.apiBodies[0]
	for _, want := range []string{`search "zelda";`, "cover.image_id", "first_release_date", "genres.name", "platforms.name", "game_type = (0,4,8,9,10)", "version_parent = null", "limit 20;"} {
		if !strings.Contains(body, want) {
			t.Errorf("body %q does not contain %q", body, want)
		}
	}
	if upstream.apiClientIDs[0] != "client-id" || upstream.apiTokens[0] != "token-1" {
		t.Errorf("client id = %q, token = %q", upstream.apiClientIDs[0], upstream.apiTokens[0])
	}
}

func TestSearchEscapesQuery(t *testing.T) {
	tests := []struct {
		name  string
		query string
		want  string
	}{
		{"quote", `a"b`, `search "a\"b";`},
		{"backslash", `a\b`, `search "a\\b";`},
		{"trailing backslash", `a\`, `search "a\\";`},
		{"quote after backslash", `a\"b`, `search "a\\\"b";`},
		{"breakout attempt", `x"; where id > 0; search "y`, `search "x\"; where id > 0; search \"y";`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			upstream, client := newFakeUpstream(t)
			if _, err := client.Search(context.Background(), tt.query); err != nil {
				t.Fatal(err)
			}
			if body := upstream.apiBodies[0]; !strings.HasPrefix(body, tt.want) {
				t.Errorf("body = %q, want prefix %q", body, tt.want)
			}
		})
	}
}

func TestGameBySlug(t *testing.T) {
	upstream, client := newFakeUpstream(t,
		fakeResponse{http.StatusOK, `[{"id":1,"name":"Hades","slug":"hades"}]`},
		fakeResponse{http.StatusOK, `[]`},
	)

	game, err := client.GameBySlug(context.Background(), `ha"des`)
	if err != nil {
		t.Fatal(err)
	}
	if game.Slug != "hades" {
		t.Errorf("Slug = %q, want hades", game.Slug)
	}
	if want := `where slug = "ha\"des" &`; !strings.Contains(upstream.apiBodies[0], want) {
		t.Errorf("body %q does not contain %q", upstream.apiBodies[0], want)
	}

	if _, err := client.GameBySlug(context.Background(), "missing"); !errors.Is(err, ErrNotFound) {
		t.Errorf("err = %v, want ErrNotFound", err)
	}
}

func TestTokenIsCached(t *testing.T) {
	upstream, client := newFakeUpstream(t)

	for range 2 {
		if _, err := client.Search(context.Background(), "a"); err != nil {
			t.Fatal(err)
		}
	}
	if upstream.tokenRequests != 1 {
		t.Errorf("token requests = %d, want 1", upstream.tokenRequests)
	}
}

func TestTokenRefreshedBeforeExpiry(t *testing.T) {
	upstream, client := newFakeUpstream(t)
	upstream.expiresIn = int((tokenExpiryLeeway - time.Second) / time.Second)

	for range 2 {
		if _, err := client.Search(context.Background(), "a"); err != nil {
			t.Fatal(err)
		}
	}
	if upstream.tokenRequests != 2 {
		t.Errorf("token requests = %d, want 2", upstream.tokenRequests)
	}
}

func TestUnauthorizedRefreshesTokenAndRetriesOnce(t *testing.T) {
	upstream, client := newFakeUpstream(t,
		fakeResponse{http.StatusUnauthorized, `{}`},
		fakeResponse{http.StatusOK, `[{"id":1,"name":"Hades","slug":"hades"}]`},
	)

	games, err := client.Search(context.Background(), "hades")
	if err != nil {
		t.Fatal(err)
	}
	if len(games) != 1 {
		t.Errorf("len(games) = %d, want 1", len(games))
	}
	if upstream.tokenRequests != 2 {
		t.Errorf("token requests = %d, want 2", upstream.tokenRequests)
	}
	if got := strings.Join(upstream.apiTokens, ","); got != "token-1,token-2" {
		t.Errorf("api tokens = %q, want token-1,token-2", got)
	}
}

func TestRepeatedUnauthorizedFails(t *testing.T) {
	upstream, client := newFakeUpstream(t,
		fakeResponse{http.StatusUnauthorized, `{}`},
		fakeResponse{http.StatusUnauthorized, `{}`},
	)

	if _, err := client.Search(context.Background(), "hades"); err == nil {
		t.Fatal("err = nil, want error")
	}
	if len(upstream.apiBodies) != 2 {
		t.Errorf("api requests = %d, want 2", len(upstream.apiBodies))
	}
}

func TestUpstreamErrors(t *testing.T) {
	_, client := newFakeUpstream(t, fakeResponse{http.StatusInternalServerError, `oops`})
	if _, err := client.Search(context.Background(), "a"); err == nil {
		t.Error("server error: err = nil, want error")
	}

	_, client = newFakeUpstream(t, fakeResponse{http.StatusOK, `not json`})
	if _, err := client.Search(context.Background(), "a"); err == nil {
		t.Error("bad json: err = nil, want error")
	}

	failing := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "denied", http.StatusForbidden)
	}))
	t.Cleanup(failing.Close)
	client = NewClient("id", "secret", failing.URL, failing.URL)
	if _, err := client.Search(context.Background(), "a"); err == nil {
		t.Error("token failure: err = nil, want error")
	}
}
