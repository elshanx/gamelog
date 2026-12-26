package igdb

import (
	"context"
	"fmt"
	"strconv"
	"strings"
)

const (
	similarLimit  = 8
	seriesLimit   = 3
	seriesFilter  = "total_rating_count >= 10 & game_type = (0,4,8)"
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
	series, err := c.relatedGames(ctx, "collections", found[0].Collections, fmt.Sprintf("id != %d & %s", id, seriesFilter))
	if err != nil {
		return nil, err
	}
	listed, err := c.relatedGames(ctx, "id", found[0].Similar, fmt.Sprintf("id != %d", id))
	if err != nil {
		return nil, err
	}
	games := interleave(series[:min(len(series), seriesLimit)], listed)
	return games[:min(len(games), similarLimit)], nil
}

func (c *Client) relatedGames(ctx context.Context, field string, ids []int64, where string) ([]Game, error) {
	if len(ids) == 0 {
		return nil, nil
	}
	return c.listGames(ctx, fmt.Sprintf("%s = (%s) & %s & %s%s", field, joinIDs(ids), where, listFilter, byRatingCount))
}

func joinIDs(ids []int64) string {
	texts := make([]string, len(ids))
	for i, id := range ids {
		texts[i] = strconv.FormatInt(id, 10)
	}
	return strings.Join(texts, ",")
}
