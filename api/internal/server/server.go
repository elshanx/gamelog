package server

import (
	"fmt"
	"log/slog"
	"net/http"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/config"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Server struct {
	cfg       config.Config
	pool      *pgxpool.Pool
	queries   *db.Queries
	sessions  *auth.Sessions
	logger    *slog.Logger
	dummyHash string
}

func New(cfg config.Config, pool *pgxpool.Pool, logger *slog.Logger) (*Server, error) {
	dummyHash, err := auth.HashPassword("dummy-password-for-timing-equalization")
	if err != nil {
		return nil, fmt.Errorf("hash dummy password: %w", err)
	}

	queries := db.New(pool)
	return &Server{
		cfg:       cfg,
		pool:      pool,
		queries:   queries,
		sessions:  auth.NewSessions(queries, cfg.CookieSecure),
		logger:    logger,
		dummyHash: dummyHash,
	}, nil
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.handleHealth)
	mux.HandleFunc("POST /v1/auth/signup", s.handleSignup)
	mux.HandleFunc("POST /v1/auth/login", s.handleLogin)
	mux.HandleFunc("POST /v1/auth/logout", s.handleLogout)
	mux.HandleFunc("GET /v1/me", s.handleMe)

	return s.recoverPanics(s.logRequests(s.cors(s.authenticate(mux))))
}
