package server

import (
	"context"
	"net/http"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestFailedPaintIsNotRetried(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")
	fake.images.respond(http.StatusInternalServerError)

	for range 3 {
		getGame(t, ts, slug)
	}

	if got := fake.images.paths(); len(got) != 1 {
		t.Errorf("image requests = %v, want one", got)
	}
}

func TestLogDoesNotWaitForThePaint(t *testing.T) {
	ts, pool, fake := newGameTestApp(t)
	id, slug := uniqueGame(t, pool)
	user := signUp(t, ts, pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")
	release := fake.images.hold(t)

	start := time.Now()
	log := putLog(t, ts, user, slug, apitypes.LogInput{Status: apitypes.Backlog})
	if took := time.Since(start); took > 2*time.Second || log.Game.Theme != nil {
		t.Errorf("put log took %v with theme %v, want a reply before the paint", took, log.Game.Theme)
	}
	release()

	waitForTheme(t, pool, id)
	expectStatus(t, send(t, user.client, http.MethodDelete, ts.URL+"/v1/games/"+slug+"/log", nil), http.StatusNoContent)
}

func TestDrainCancelsAHangingPaint(t *testing.T) {
	ts, srv, fake := startGameTestApp(t)
	id, slug := uniqueGame(t, srv.pool)
	user := signUp(t, ts, srv.pool)
	fake.respond(http.StatusOK, "["+artGameJSON(id, slug, "art1", "cov1")+"]")
	fake.images.hold(t)
	expectStatus(t, putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{slug}}), http.StatusNoContent)
	eventually(t, "the image request", func() bool { return len(fake.images.paths()) == 1 })

	ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel()
	start := time.Now()
	srv.Drain(ctx)

	if took := time.Since(start); took > time.Second {
		t.Errorf("drain took %v", took)
	}
	expectStatus(t, putFavourites(t, ts, user, apitypes.FavouritesInput{Slugs: []string{}}), http.StatusNoContent)
}
