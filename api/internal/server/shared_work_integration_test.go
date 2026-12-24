package server

import (
	"context"
	"net/http"
	"sync"
	"testing"
	"time"
)

func openConcurrently(t *testing.T, release func(), urls ...string) {
	t.Helper()
	var wg sync.WaitGroup
	for i := range 10 {
		client := newClient(t)
		wg.Go(func() {
			if got := statusOf(context.Background(), client, urls[i%len(urls)]); got != http.StatusOK {
				t.Errorf("status = %d, want 200", got)
			}
		})
	}
	time.Sleep(500 * time.Millisecond)
	release()
	wg.Wait()
}

func TestConcurrentOpensShareOneFetchAndPaint(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")

	openConcurrently(t, fake.hold(t), ts.URL+"/v1/games/"+slug)

	if fake.callCount() != 1 || len(fake.images.paths()) != 2 {
		t.Errorf("igdb calls = %d, image requests = %d, want 1 and 2", fake.callCount(), len(fake.images.paths()))
	}
}

func TestConcurrentSearchesShareOneCall(t *testing.T) {
	ts, _, fake := newGameTestApp(t)

	openConcurrently(t, fake.hold(t), ts.URL+"/v1/games/search?q=Zelda", ts.URL+"/v1/games/search?q=+zelda+")

	if fake.callCount() != 1 {
		t.Errorf("igdb calls = %d, want 1", fake.callCount())
	}
}

func TestCancelledCallerDoesNotFailTheOthers(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+igdbGameJSON(id, slug, "Shared")+"]")
	release := fake.hold(t)
	url := ts.URL + "/v1/games/" + slug

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	go statusOf(ctx, newClient(t), url)
	eventually(t, "the first igdb call", func() bool { return fake.callCount() == 1 })
	second := make(chan int)
	client := newClient(t)
	go func() { second <- statusOf(context.Background(), client, url) }()
	time.Sleep(100 * time.Millisecond)
	cancel()
	time.Sleep(100 * time.Millisecond)
	release()

	if got := <-second; got != http.StatusOK {
		t.Errorf("status = %d, want 200", got)
	}
}
