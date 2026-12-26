package server

import (
	"context"
	"fmt"

	"github.com/elshanx/gamelog/api/internal/db"
)

func listKey(name string) string {
	return "list:" + name
}

func (s *Server) refreshListInBackground(source listSource) {
	if s.refreshFailures.blocked(listKey(source.name)) || source.gate != nil && !source.gate.CompareAndSwap(false, true) {
		return
	}
	s.shared.running.Go(func() {
		if source.gate != nil {
			defer source.gate.Store(false)
		}
		if _, err := s.sharedListRefresh(s.shared.ctx, source); err != nil {
			s.logger.Warn("serving stale game list", "list", source.name, "error", err)
		}
	})
}

func (s *Server) sharedListRefresh(ctx context.Context, source listSource) (db.GameList, error) {
	key := listKey(source.name)
	return share(ctx, s.shared, key, func(ctx context.Context) (db.GameList, error) {
		list, err := s.cachedList(ctx, source.name)
		if err != nil || list.Name != "" && isFresh(list, source.ttl) {
			return list, err
		}
		if s.refreshFailures.blocked(key) {
			return db.GameList{}, errUpstream
		}
		list, err = s.refreshList(ctx, source)
		if err != nil && s.shared.ctx.Err() == nil {
			s.refreshFailures.record(key)
		}
		return list, err
	})
}

func (s *Server) refreshList(ctx context.Context, source listSource) (db.GameList, error) {
	found, err := source.fetch(ctx)
	if err != nil {
		return db.GameList{}, fmt.Errorf("%w: %w", errUpstream, err)
	}
	saved, err := s.saveGames(ctx, found)
	if err != nil {
		return db.GameList{}, err
	}
	params := db.SaveGameListParams{Name: source.name, GameIds: make([]int64, len(saved))}
	for i, game := range saved {
		params.GameIds[i] = game.ID
	}
	list, err := s.queries.SaveGameList(ctx, params)
	if err != nil {
		return db.GameList{}, fmt.Errorf("save game list: %w", err)
	}
	return list, nil
}
