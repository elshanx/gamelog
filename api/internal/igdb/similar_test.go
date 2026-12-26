package igdb

import (
	"context"
	"slices"
	"strings"
	"testing"
)

func games(from, to int64) string {
	var items []string
	for id := from; id <= to; id++ {
		items = append(items, released(id, "0"))
	}
	return "[" + strings.Join(items, ",") + "]"
}

func TestSimilarAlternatesSeriesAndListedGames(t *testing.T) {
	upstream, client := newFakeUpstream(t, respondWith(
		`[{"similar_games":[11,12],"collections":[5,6]}]`,
		games(1, 5),
		games(3, 12),
	)...)

	found, err := client.Similar(context.Background(), 99)

	if err != nil || !slices.Equal(ids(found), []int64{1, 3, 2, 4, 5, 6, 7, 8}) {
		t.Fatalf("ids = %v, err = %v", ids(found), err)
	}
	for i, wants := range [][]string{
		{"where id = 99;"},
		{"collections = (5,6)", "id != 99", "total_rating_count >= 10", "game_type = (0,4,8)", "version_parent = null", "themes != (42)", "keywords != (2004,24124,60347)", "sort total_rating_count desc"},
		{"id = (11,12)", "id != 99", "version_parent = null", "themes != (42)", "keywords != (2004,24124,60347)", "sort total_rating_count desc"},
	} {
		for _, want := range wants {
			if !strings.Contains(upstream.apiBodies[i], want) {
				t.Errorf("request %d = %q, want %q", i, upstream.apiBodies[i], want)
			}
		}
	}
}

func TestSimilarWithoutRelationsAsksOnce(t *testing.T) {
	upstream, client := newFakeUpstream(t, respondWith(`[{}]`)...)

	found, err := client.Similar(context.Background(), 99)

	if err != nil || len(found) != 0 || len(upstream.apiBodies) != 1 {
		t.Errorf("found = %v, err = %v, requests = %d", found, err, len(upstream.apiBodies))
	}
}
