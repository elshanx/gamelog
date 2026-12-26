package server

import (
	"context"
	"errors"
	"fmt"

	"github.com/elshanx/gamelog/api/internal/db"
)

func listKey(name string) string {
	return "list:" + name
}

func (s *Server) refreshListInBackground(name string, fetch listFetcher) {
	if s.refreshFailures.blocked(listKey(name)) {
		return
	}
	s.shared.running.Go(func() {
		if _, err := s.sharedListRefresh(s.shared.ctx, name, fetch); err != nil {
			s.logger.Warn("serving stale game list", "list", name, "error", err)
		}
	})
}

func (s *Server) sharedListRefresh(ctx context.Context, name string, fetch listFetcher) (db.GameList, error) {
	return share(ctx, s.shared, listKey(name), func(ctx context.Context) (db.GameList, error) {
		list, err := s.cachedList(ctx, name)
		if err != nil || list.Name != "" && isFresh(list) {
			return list, err
		}
		if s.refreshFailures.blocked(listKey(name)) {
			return db.GameList{}, errUpstream
		}
		list, err = s.refreshList(ctx, name, fetch)
		if err != nil && s.shared.ctx.Err() == nil {
			s.refreshFailures.record(listKey(name))
		}
		return list, err
	})
}

func (s *Server) refreshList(ctx context.Context, name string, fetch listFetcher) (db.GameList, error) {
	found, err := fetch(s.igdb, ctx)
	if err == nil && len(found) == 0 {
		err = errors.New("empty game list")
	}
	if err != nil {
		return db.GameList{}, fmt.Errorf("%w: %w", errUpstream, err)
	}
	saved, err := s.saveGames(ctx, found)
	if err != nil {
		return db.GameList{}, err
	}
	params := db.SaveGameListParams{Name: name, GameIds: make([]int64, len(saved))}
	for i, game := range saved {
		params.GameIds[i] = game.ID
	}
	list, err := s.queries.SaveGameList(ctx, params)
	if err != nil {
		return db.GameList{}, fmt.Errorf("save game list: %w", err)
	}
	return list, nil
}
