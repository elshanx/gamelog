package igdb

import (
	"context"
	"fmt"
	"net/http"
	"slices"
	"strings"
	"testing"
)

func released(id int64, format string) string {
	return fmt.Sprintf(`{"id":%d,"slug":"g%d","first_release_date":1798675200,"release_dates":[{"date":1798675200,"date_format":%s}]}`, id, id, format)
}

func respondWith(bodies ...string) []fakeResponse {
	responses := make([]fakeResponse, len(bodies))
	for i, body := range bodies {
		responses[i] = fakeResponse{status: http.StatusOK, body: body}
	}
	return responses
}

func ids(games []Game) []int64 {
	result := make([]int64, len(games))
	for i, g := range games {
		result[i] = g.ID
	}
	return result
}

func TestReleasePrecision(t *testing.T) {
	first, other := int64(100), int64(200)
	format := func(id int) *int { return &id }

	for name, test := range map[string]struct {
		dates []apiReleaseDate
		want  string
	}{
		"day":                 {[]apiReleaseDate{{&first, format(0)}}, PrecisionDay},
		"month":               {[]apiReleaseDate{{&first, format(1)}}, PrecisionMonth},
		"year":                {[]apiReleaseDate{{&first, format(2)}}, PrecisionYear},
		"quarter":             {[]apiReleaseDate{{&first, format(4)}}, PrecisionQuarter},
		"finest wins":         {[]apiReleaseDate{{&first, format(2)}, {&first, format(0)}}, PrecisionDay},
		"other date ignored":  {[]apiReleaseDate{{&other, format(0)}, {&first, format(6)}}, PrecisionQuarter},
		"no format":           {[]apiReleaseDate{{&first, nil}}, PrecisionYear},
		"no matching release": {nil, PrecisionYear},
	} {
		t.Run(name, func(t *testing.T) {
			if got := releasePrecision(first, test.dates); got != test.want {
				t.Errorf("precision = %q, want %q", got, test.want)
			}
		})
	}
}

func TestPopularFusesTrendingSignals(t *testing.T) {
	upstream, client := newFakeUpstream(t, respondWith(
		`[{"game_id":7},{"game_id":3},{"game_id":9}]`,
		`[{"game_id":1},{"game_id":3}]`,
		`[{"game_id":9}]`,
		`[]`,
		"["+released(1, "0")+","+released(3, "0")+","+released(7, "0")+"]",
	)...)

	games, err := client.Popular(context.Background())

	if err != nil || !slices.Equal(ids(games), []int64{3, 7, 1}) {
		t.Fatalf("ids = %v, err = %v, want [3 7 1]", ids(games), err)
	}
	for i, wants := range [][]string{
		{"popularity_type = 1;", "sort value desc;", "limit 100;"},
		{"popularity_type = 2;"},
		{"popularity_type = 5;"},
		{"popularity_type = 34;"},
		{"id = (9,3,7,1)", "game_type = (0,4,8,9,10)", "version_parent = null", "themes != (42)", "keywords != (2004,24124,60347)", "release_dates.date_format"},
	} {
		for _, want := range wants {
			if !strings.Contains(upstream.apiBodies[i], want) {
				t.Errorf("request %d = %q, want %q", i, upstream.apiBodies[i], want)
			}
		}
	}
}

func TestNewReleasesKeepsOnlyExactDates(t *testing.T) {
	_, client := newFakeUpstream(t, respondWith("["+released(1, "2")+","+released(2, "0")+","+released(3, "1")+"]")...)

	games, err := client.NewReleases(context.Background())

	if err != nil || !slices.Equal(ids(games), []int64{2}) {
		t.Errorf("ids = %v, err = %v, want [2]", ids(games), err)
	}
}

func TestUpcomingAlternatesHypedAndWishlisted(t *testing.T) {
	upstream, client := newFakeUpstream(t, respondWith(
		"["+released(1, "0")+","+released(2, "0")+","+released(3, "0")+"]",
		`[{"game_id":4},{"game_id":1},{"game_id":5}]`,
		"["+released(1, "0")+","+released(4, "0")+","+released(5, "0")+"]",
	)...)

	games, err := client.Upcoming(context.Background())

	if err != nil || !slices.Equal(ids(games), []int64{1, 4, 2, 3, 5}) {
		t.Errorf("ids = %v, err = %v, want [1 4 2 3 5]", ids(games), err)
	}
	if !strings.Contains(upstream.apiBodies[1], "popularity_type = 10;") {
		t.Errorf("request = %q, want popularity type 10", upstream.apiBodies[1])
	}
}

func TestListsAreCapped(t *testing.T) {
	games := make([]string, ListLimit+5)
	for i := range games {
		games[i] = released(int64(i+1), "0")
	}
	_, client := newFakeUpstream(t, respondWith("["+strings.Join(games, ",")+"]")...)

	got, err := client.NewReleases(context.Background())

	if err != nil || len(got) != ListLimit {
		t.Errorf("len = %d, err = %v, want %d", len(got), err, ListLimit)
	}
}
