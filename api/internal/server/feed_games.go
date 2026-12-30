package server

import (
	"context"
	"fmt"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
)

const feedGamesLimit = 10

func (s *Server) handleFeedGames(w http.ResponseWriter, r *http.Request) {
	viewer, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	items, err := s.listFeedGames(r.Context(), viewer.ID)
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.writeJSON(w, http.StatusOK, apitypes.FeedGames{Items: items})
}

func (s *Server) listFeedGames(ctx context.Context, viewerID int64) ([]apitypes.FeedGame, error) {
	rows, err := s.queries.ListFeedGames(ctx, db.ListFeedGamesParams{FollowerID: viewerID, PageSize: feedGamesLimit})
	if err != nil {
		return nil, fmt.Errorf("list feed games: %w", err)
	}
	players, err := s.feedPlayers(ctx, rows)
	if err != nil {
		return nil, err
	}
	items := make([]apitypes.FeedGame, len(rows))
	for i, row := range rows {
		items[i] = newFeedGameResponse(row, players)
	}
	return items, nil
}

func (s *Server) feedPlayers(ctx context.Context, rows []db.ListFeedGamesRow) (map[int64]apitypes.PublicUser, error) {
	var ids []int64
	for _, row := range rows {
		ids = append(ids, row.PlayerIds...)
	}
	users, err := s.queries.ListUsersByIDs(ctx, ids)
	if err != nil {
		return nil, fmt.Errorf("list feed players: %w", err)
	}
	players := make(map[int64]apitypes.PublicUser, len(users))
	for _, user := range users {
		players[user.ID] = newPublicUserResponse(user)
	}
	return players, nil
}

func newFeedGameResponse(row db.ListFeedGamesRow, players map[int64]apitypes.PublicUser) apitypes.FeedGame {
	item := apitypes.FeedGame{
		Game:        newGameSummaryResponse(row.Game),
		PlayerCount: row.PlayerCount,
		Players:     make([]apitypes.PublicUser, len(row.PlayerIds)),
	}
	for i, id := range row.PlayerIds {
		item.Players[i] = players[id]
	}
	if row.AverageRating > 0 {
		item.AverageRating = &row.AverageRating
	}
	return item
}
