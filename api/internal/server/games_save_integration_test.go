package server

import (
	"context"
	"fmt"
	"slices"
	"sync"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgxpool"
)

func newIGDBGames(t *testing.T, pool *pgxpool.Pool, count int) []igdb.Game {
	t.Helper()
	base := time.Now().UnixNano()
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "delete from games where id >= $1 and id < $1 + $2", base, count); err != nil {
			t.Errorf("cleanup games: %v", err)
		}
	})
	games := make([]igdb.Game, count)
	for i := range games {
		slug := fmt.Sprintf("it-batch-%d-%d", base, i)
		games[i] = igdb.Game{ID: base + int64(i), Slug: slug, Name: slug, Genres: []string{}, Platforms: []string{}}
	}
	return games
}

func reversed(games []igdb.Game) []igdb.Game {
	out := slices.Clone(games)
	slices.Reverse(out)
	return out
}

func TestConcurrentSavesOfNewGamesSucceed(t *testing.T) {
	_, srv, _ := startGameTestApp(t)

	for range 5 {
		games := newIGDBGames(t, srv.pool, 20)
		batches := [][]igdb.Game{games, reversed(games)}
		var wg sync.WaitGroup
		for i := range 8 {
			wg.Go(func() {
				if _, err := srv.saveGames(context.Background(), batches[i%2]); err != nil {
					t.Error(err)
				}
			})
		}
		wg.Wait()
	}
}

func TestFavouritesDoNotDeadlockWithSaves(t *testing.T) {
	ts, srv, _ := startGameTestApp(t)
	games := newIGDBGames(t, srv.pool, 2)
	user := signUp(t, ts, srv.pool)
	if _, err := srv.saveGames(context.Background(), games); err != nil {
		t.Fatal(err)
	}
	ids, upstream := []int64{games[0].ID, games[1].ID}, reversed(games)

	var wg sync.WaitGroup
	wg.Go(func() {
		for range 200 {
			if err := srv.replaceFavourites(context.Background(), user.self.ID, ids); err != nil {
				t.Error(err)
				return
			}
		}
	})
	wg.Go(func() {
		for range 200 {
			if _, err := srv.saveGames(context.Background(), upstream); err != nil {
				t.Error(err)
				return
			}
		}
	})
	wg.Wait()
}
