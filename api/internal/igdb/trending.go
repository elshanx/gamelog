package igdb

import (
	"cmp"
	"context"
	"slices"
)

const (
	popularityVisits      = 1
	popularityWantToPlay  = 2
	popularitySteamPeak   = 5
	popularityTwitchHours = 34
	rankDamping           = 20
)

var trendingSignals = [...]int{popularityVisits, popularityWantToPlay, popularitySteamPeak, popularityTwitchHours}

func (c *Client) Popular(ctx context.Context) ([]Game, error) {
	signals := make([][]popularity, len(trendingSignals))
	for i, signal := range trendingSignals {
		ranked, err := c.topRanked(ctx, signal)
		if err != nil {
			return nil, err
		}
		signals[i] = ranked
	}
	fused := fuseRanks(signals)
	games, err := c.gamesInOrder(ctx, fused[:min(len(fused), listCandidates)], listFilter)
	return capped(games), err
}

type standing struct {
	signals int
	score   float64
}

func fuseRanks(signals [][]popularity) []popularity {
	standings := map[int64]standing{}
	var fused []popularity
	for _, ranked := range signals {
		counted := map[int64]bool{}
		for i, r := range ranked {
			if counted[r.GameID] {
				continue
			}
			counted[r.GameID] = true
			current, seen := standings[r.GameID]
			if !seen {
				fused = append(fused, r)
			}
			standings[r.GameID] = standing{current.signals + 1, current.score + 1/float64(rankDamping+i+1)}
		}
	}
	slices.SortStableFunc(fused, func(a, b popularity) int {
		first, second := standings[a.GameID], standings[b.GameID]
		return cmp.Or(cmp.Compare(min(second.signals, 2), min(first.signals, 2)), cmp.Compare(second.score, first.score))
	})
	return fused
}
