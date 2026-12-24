package server

import (
	"bytes"
	"context"
	"io"
	"net/http"
	"sync"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestLikeOnALogBeingDeletedIsNotFound(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 1)
	paintSeeded(t, pool, games)
	author, fan := signUp(t, ts, pool), signUp(t, ts, pool)
	log := putLog(t, ts, author, games[0].slug, apitypes.LogInput{Status: apitypes.Played})

	ctx := context.Background()
	tx, err := pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, "delete from logs where id = $1", log.ID); err != nil {
		t.Fatal(err)
	}
	status := make(chan int)
	go func() {
		req, _ := http.NewRequest(http.MethodPut, ts.URL+"/v1/logs/"+itoa(log.ID)+"/like", nil)
		resp, err := fan.client.Do(req)
		if err != nil {
			status <- 0
			return
		}
		resp.Body.Close()
		status <- resp.StatusCode
	}()
	time.Sleep(300 * time.Millisecond)
	if err := tx.Commit(ctx); err != nil {
		t.Fatal(err)
	}

	if got := <-status; got != http.StatusNotFound {
		t.Errorf("status = %d, want 404", got)
	}
}

func TestPutLogRacingDeleteNeverReturnsNull(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 1)
	paintSeeded(t, pool, games)
	user := signUp(t, ts, pool)
	url := ts.URL + "/v1/games/" + games[0].slug + "/log"

	for range 60 {
		var wg sync.WaitGroup
		for i := range 6 {
			method := []string{http.MethodPut, http.MethodDelete}[i%2]
			wg.Go(func() {
				req, _ := http.NewRequest(method, url, bytes.NewBufferString(`{"status":"played"}`))
				resp, err := user.client.Do(req)
				if err != nil {
					t.Error(err)
					return
				}
				defer resp.Body.Close()
				body, _ := io.ReadAll(resp.Body)
				if method == http.MethodPut && (resp.StatusCode != http.StatusOK || string(bytes.TrimSpace(body)) == "null") {
					t.Errorf("put = %d %s", resp.StatusCode, body)
				}
			})
		}
		wg.Wait()
		if t.Failed() {
			return
		}
	}
}

func TestFavouritesPastTheirDeadlineWriteNothing(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	srv.favouritesTimeout = 200 * time.Millisecond
	id, slug := uniqueGame(t, srv.pool)
	user := signUp(t, ts, srv.pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Slow")+"]")
	release := fake.hold(t)

	start := time.Now()
	resp := putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{slug}})
	expectStatus(t, resp, http.StatusBadGateway)
	if took := time.Since(start); took > 2*time.Second {
		t.Errorf("reply took %v", took)
	}
	release()

	eventually(t, "the shared fetch", func() bool {
		return statusOf(context.Background(), user.client, ts.URL+"/v1/games/"+slug) == http.StatusOK
	})
	expectFavourites(t, getFavourites(t, ts, user.client, user.self.Username))
}
