package igdb

import (
	"context"
	"fmt"
	"slices"
	"time"
)

const (
	ListLimit          = 48
	listCandidates     = 100
	newReleaseWindow   = 75 * 24 * time.Hour
	popularityWishlist = 10
	listFilter         = mainGameFilter + " & themes != (" + eroticTheme + ") & keywords != (" + fanGameKeywords + ")"
	eroticTheme        = "42"
	fanGameKeywords    = "2004,24124,60347"
	byHypes            = " & hypes != null; sort hypes desc"
)

type popularity struct {
	GameID int64 `json:"game_id"`
}

func (c *Client) NewReleases(ctx context.Context) ([]Game, error) {
	now := time.Now()
	released := fmt.Sprintf("first_release_date > %d & first_release_date <= %d & %s", now.Add(-newReleaseWindow).Unix(), now.Unix(), listFilter)
	games, err := c.listGames(ctx, released+byHypes)
	if err != nil {
		return nil, err
	}
	return capped(slices.DeleteFunc(games, func(g Game) bool { return g.ReleasePrecision != PrecisionDay })), nil
}

func (c *Client) Upcoming(ctx context.Context) ([]Game, error) {
	unreleased := fmt.Sprintf("first_release_date > %d & %s", time.Now().Unix(), listFilter)
	hyped, err := c.listGames(ctx, unreleased+byHypes)
	if err != nil {
		return nil, err
	}
	wishlisted, err := c.rankedGames(ctx, popularityWishlist, unreleased)
	if err != nil {
		return nil, err
	}
	return capped(interleave(hyped, wishlisted)), nil
}

func (c *Client) All(ctx context.Context, page int) ([]Game, error) {
	return c.queryGames(ctx, fmt.Sprintf("%s where %s & total_rating_count != null%s; limit %d; offset %d;",
		gameFields, listFilter, byRatingCount, ListLimit, (page-1)*ListLimit))
}

func (c *Client) listGames(ctx context.Context, where string) ([]Game, error) {
	return c.queryGames(ctx, fmt.Sprintf("%s where %s; limit %d;", gameFields, where, listCandidates))
}

func (c *Client) rankedGames(ctx context.Context, popularityType int, where string) ([]Game, error) {
	ranked, err := c.topRanked(ctx, popularityType)
	if err != nil {
		return nil, err
	}
	return c.gamesInOrder(ctx, ranked, where)
}

func (c *Client) topRanked(ctx context.Context, popularityType int) ([]popularity, error) {
	var ranked []popularity
	body := fmt.Sprintf("fields game_id,value; where popularity_type = %d; sort value desc; limit %d;", popularityType, listCandidates)
	err := c.query(ctx, "/popularity_primitives", body, &ranked)
	return ranked, err
}

func (c *Client) gamesInOrder(ctx context.Context, ranked []popularity, where string) ([]Game, error) {
	if len(ranked) == 0 {
		return nil, nil
	}
	ids := make([]int64, len(ranked))
	for i, r := range ranked {
		ids[i] = r.GameID
	}
	found, err := c.listGames(ctx, fmt.Sprintf("id = (%s) & %s", joinIDs(ids), where))
	if err != nil {
		return nil, err
	}
	return inRankOrder(ranked, found), nil
}

func inRankOrder(ranked []popularity, found []Game) []Game {
	byID := make(map[int64]Game, len(found))
	for _, g := range found {
		byID[g.ID] = g
	}
	games := make([]Game, 0, len(found))
	for _, r := range ranked {
		if g, ok := byID[r.GameID]; ok {
			games = append(games, g)
			delete(byID, r.GameID)
		}
	}
	return games
}

func interleave(first, second []Game) []Game {
	seen := make(map[int64]bool, len(first)+len(second))
	var games []Game
	for i := range max(len(first), len(second)) {
		for _, list := range [][]Game{first, second} {
			if i < len(list) && !seen[list[i].ID] {
				seen[list[i].ID] = true
				games = append(games, list[i])
			}
		}
	}
	return games
}

func capped(games []Game) []Game {
	return games[:min(len(games), ListLimit)]
}
