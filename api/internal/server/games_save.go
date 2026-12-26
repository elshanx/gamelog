package server

import (
	"context"
	"errors"
	"fmt"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgtype"
)

const retiredSlugMark = "~"

func (s *Server) saveGames(ctx context.Context, games []igdb.Game) ([]db.Game, error) {
	if len(games) == 0 {
		return nil, nil
	}
	params := upsertGameParams(games)
	incoming := db.ReleaseSlugsParams{Slugs: make([]string, len(params)), Ids: make([]int64, len(params))}
	for i, game := range params {
		incoming.Slugs[i], incoming.Ids[i] = game.Slug, game.ID
	}

	saved := make([]db.Game, 0, len(games))
	err := s.inTx(ctx, func(qtx *db.Queries) error {
		if err := qtx.LockGames(ctx); err != nil {
			return fmt.Errorf("lock games: %w", err)
		}
		if err := qtx.ReleaseSlugs(ctx, incoming); err != nil {
			return fmt.Errorf("release slugs: %w", err)
		}
		var saveErr error
		qtx.UpsertGame(ctx, params).QueryRow(func(_ int, game db.Game, err error) {
			if err != nil {
				saveErr = errors.Join(saveErr, err)
				return
			}
			saved = append(saved, game)
		})
		return saveErr
	})
	if err != nil {
		return nil, fmt.Errorf("upsert games: %w", err)
	}
	return saved, nil
}

func upsertGameParams(games []igdb.Game) []db.UpsertGameParams {
	params := make([]db.UpsertGameParams, len(games))
	owners := make(map[string]int64, len(games))
	for i, game := range games {
		slug := game.Slug
		if owner, taken := owners[slug]; taken && owner != game.ID {
			slug += retiredSlugMark + strconv.FormatInt(game.ID, 10)
		}
		owners[slug] = game.ID
		params[i] = db.UpsertGameParams{
			ID:               game.ID,
			Slug:             slug,
			Name:             game.Name,
			Summary:          game.Summary,
			CoverUrl:         game.CoverURL,
			Genres:           game.Genres,
			Platforms:        game.Platforms,
			ArtworkUrl:       game.ArtworkURL,
			Developer:        game.Developer,
			ReleasePrecision: game.ReleasePrecision,
		}
		if game.ReleaseDate != nil {
			params[i].ReleaseDate = pgtype.Date{Time: *game.ReleaseDate, Valid: true}
		}
	}
	return params
}
