package igdb

import (
	"context"
	"fmt"
	"strconv"
	"strings"
)

const (
	similarLimit  = 24
	seriesLimit   = 3
	wellRated     = "total_rating_count >= 10"
	seriesTypes   = "game_type = (0,4,8)"
	byRatingCount = "; sort total_rating_count desc"
)

type relations struct {
	Similar     []int64 `json:"similar_games"`
	Collections []int64 `json:"collections"`
}

func (c *Client) Similar(ctx context.Context, id int64) ([]Game, error) {
	var found []relations
	if err := c.query(ctx, "/games", fmt.Sprintf("fields similar_games,collections; where id = %d;", id), &found); err != nil || len(found) == 0 {
		return nil, err
	}
	series, err := c.seriesGames(ctx, id, found[0].Collections)
	if err != nil {
		return nil, err
	}
	linked, err := c.linkedGames(ctx, id, found[0].Similar)
	if err != nil {
		return nil, err
	}
	games := interleave(series[:min(len(series), seriesLimit)], linked)
	return games[:min(len(games), similarLimit)], nil
}

func (c *Client) seriesGames(ctx context.Context, id int64, collections []int64) ([]Game, error) {
	if len(collections) == 0 {
		return nil, nil
	}
	return c.ratedGames(ctx, id, fmt.Sprintf("collections = (%s) & %s & %s", joinIDs(collections), wellRated, seriesTypes))
}

func (c *Client) linkedGames(ctx context.Context, id int64, listed []int64) ([]Game, error) {
	where := fmt.Sprintf("similar_games = (%d) & %s", id, wellRated)
	if len(listed) > 0 {
		where = fmt.Sprintf("(id = (%s) | %s)", joinIDs(listed), where)
	}
	return c.ratedGames(ctx, id, where)
}

func (c *Client) ratedGames(ctx context.Context, self int64, where string) ([]Game, error) {
	return c.listGames(ctx, fmt.Sprintf("%s & id != %d & %s%s", where, self, listFilter, byRatingCount))
}

func joinIDs(ids []int64) string {
	texts := make([]string, len(ids))
	for i, id := range ids {
		texts[i] = strconv.FormatInt(id, 10)
	}
	return strings.Join(texts, ",")
}
