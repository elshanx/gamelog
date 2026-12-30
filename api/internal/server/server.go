package server

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"sync/atomic"
	"time"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/config"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/elshanx/gamelog/api/internal/igdb"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/time/rate"
)

type Server struct {
	cfg      config.Config
	pool     *pgxpool.Pool
	queries  *db.Queries
	sessions *auth.Sessions
	igdb     *igdb.Client
	logger   *slog.Logger
	logins   *auth.LoginThrottle
	signups  *rate.Limiter

	confirms      *auth.LoginThrottle
	uploads       *auth.LoginThrottle
	reports       *auth.LoginThrottle
	decodes       chan struct{}
	resetRequests *rate.Limiter
	resetAttempts *rate.Limiter
	sendReset     resetSender

	dummyHash string
	shared    *detached

	refreshFailures   failures
	refreshing        atomic.Bool
	searchBudget      time.Duration
	favouritesTimeout time.Duration
}

func New(cfg config.Config, pool *pgxpool.Pool, igdbClient *igdb.Client, logger *slog.Logger) (*Server, error) {
	dummyHash, err := auth.HashPassword(context.Background(), "dummy-password-for-timing-equalization")
	if err != nil {
		return nil, fmt.Errorf("hash dummy password: %w", err)
	}

	queries := db.New(pool)
	return &Server{
		cfg:      cfg,
		pool:     pool,
		queries:  queries,
		sessions: auth.NewSessions(queries, cfg.CookieSecure),
		igdb:     igdbClient,
		logger:   logger,
		logins:   auth.NewLoginThrottle(),
		signups:  rate.NewLimiter(signupsPerSecond, signupBurst),
		confirms: auth.NewLoginThrottle(),
		uploads:  auth.NewLoginThrottle(),
		reports:  auth.NewLoginThrottle(),
		decodes:  make(chan struct{}, concurrentDecodes),

		resetRequests: rate.NewLimiter(resetsPerSecond, resetBurst),
		resetAttempts: rate.NewLimiter(resetsPerSecond, resetBurst),
		sendReset:     newResetSender(cfg, logger),
		dummyHash:     dummyHash,
		shared:        newDetached(),

		refreshFailures:   failures{retryAt: map[string]time.Time{}},
		searchBudget:      defaultSearchBudget,
		favouritesTimeout: defaultFavouritesTimeout,
	}, nil
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.handleHealth)
	mux.HandleFunc("POST /v1/auth/signup", s.handleSignup)
	mux.HandleFunc("POST /v1/auth/login", s.handleLogin)
	mux.HandleFunc("POST /v1/auth/logout", s.handleLogout)
	mux.HandleFunc("GET /v1/me", s.handleMe)
	mux.HandleFunc("DELETE /v1/me", s.handleDeleteAccount)
	mux.HandleFunc("PUT /v1/me/password", s.handleChangePassword)
	mux.HandleFunc("PUT /v1/me/avatar", s.handleUploadAvatar)
	mux.HandleFunc("DELETE /v1/me/avatar", s.handleRemoveAvatar)
	mux.HandleFunc("GET /v1/avatars/{key}", s.handleGetAvatar)
	mux.HandleFunc("GET /v1/me/games", s.handleListMyGames)
	mux.HandleFunc("GET /v1/me/statuses", s.handleListMyStatuses)
	mux.HandleFunc("POST /v1/auth/password-reset", s.handleRequestPasswordReset)
	mux.HandleFunc("POST /v1/auth/password-reset/confirm", s.handleResetPassword)
	mux.HandleFunc("GET /v1/games/search", s.handleSearchGames)
	mux.HandleFunc("GET /v1/game-lists/{list}", s.handleGameList)
	mux.HandleFunc("GET /v1/games/{slug}", s.handleGetGame)
	mux.HandleFunc("GET /v1/games/{slug}/similar", s.handleSimilarGames)
	mux.HandleFunc("PUT /v1/games/{slug}/log", s.handlePutLog)
	mux.HandleFunc("DELETE /v1/games/{slug}/log", s.handleDeleteLog)
	mux.HandleFunc("GET /v1/games/{slug}/logs", s.handleGameLogs)
	mux.HandleFunc("PUT /v1/logs/{id}/like", s.handlePutLike)
	mux.HandleFunc("DELETE /v1/logs/{id}/like", s.handleDeleteLike)
	mux.HandleFunc("GET /v1/users/{username}", s.handleGetProfile)
	mux.HandleFunc("GET /v1/users/{username}/logs", s.handleUserLogs)
	mux.HandleFunc("PUT /v1/users/{username}/follow", s.handlePutFollow)
	mux.HandleFunc("DELETE /v1/users/{username}/follow", s.handleDeleteFollow)
	mux.HandleFunc("GET /v1/users/{username}/library/{status}", s.handleGetLibraryShelf)
	mux.HandleFunc("PUT /v1/me/favourites", s.handlePutFavourites)
	mux.HandleFunc("GET /v1/feed", s.handleFeed)
	mux.HandleFunc("GET /v1/feed/spotlight", s.handleFeedSpotlight)
	mux.HandleFunc("GET /v1/feed/games", s.handleFeedGames)
	mux.HandleFunc("PATCH /v1/me", s.handlePatchMe)
	mux.HandleFunc("GET /v1/me/blocks", s.handleListBlocks)
	mux.HandleFunc("PUT /v1/users/{username}/block", s.handlePutBlock)
	mux.HandleFunc("DELETE /v1/users/{username}/block", s.handleDeleteBlock)
	mux.HandleFunc("POST /v1/users/{username}/report", s.handleReportUser)
	mux.HandleFunc("POST /v1/logs/{id}/report", s.handleReportReview)
	mux.HandleFunc("GET /v1/admin/reports", s.handleListReports)
	mux.HandleFunc("POST /v1/admin/reports/{id}/resolve", s.handleResolveReport)

	return s.recoverPanics(s.logRequests(s.securityHeaders(s.cors(s.rejectBadURL(s.authenticate(s.routeErrorsAsJSON(mux)))))))
}
