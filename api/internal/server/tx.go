package server

import (
	"context"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

func (s *Server) inTx(ctx context.Context, work func(*db.Queries) error) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		return work(s.queries.WithTx(tx))
	})
}
