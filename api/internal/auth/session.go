package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

const (
	CookieName = "session"
	SessionTTL = 30 * 24 * time.Hour

	tokenBytes = 32
)

var (
	ErrNoSession        = errors.New("no valid session")
	ErrStaleCredentials = errors.New("password changed during sign-in")
)

type contextKey struct{}

type Sessions struct {
	queries      *db.Queries
	cookieSecure bool
}

func NewSessions(queries *db.Queries, cookieSecure bool) *Sessions {
	return &Sessions{queries: queries, cookieSecure: cookieSecure}
}

func NewToken() (string, []byte, error) {
	raw := make([]byte, tokenBytes)
	if _, err := rand.Read(raw); err != nil {
		return "", nil, fmt.Errorf("generate token: %w", err)
	}
	token := base64.RawURLEncoding.EncodeToString(raw)
	return token, HashToken(token), nil
}

func (s *Sessions) Start(ctx context.Context, queries *db.Queries, w http.ResponseWriter, user db.User) error {
	token, tokenHash, err := NewToken()
	if err != nil {
		return err
	}
	expiresAt := time.Now().Add(SessionTTL)

	created, err := queries.CreateSession(ctx, db.CreateSessionParams{
		TokenHash:    tokenHash,
		UserID:       user.ID,
		PasswordHash: user.PasswordHash,
		ExpiresAt:    expiresAt,
	})
	if err != nil {
		return fmt.Errorf("create session: %w", err)
	}
	if created == 0 {
		return ErrStaleCredentials
	}

	s.setCookie(w, token, expiresAt, int(SessionTTL.Seconds()))
	return nil
}

func (s *Sessions) Clear(w http.ResponseWriter) {
	s.setCookie(w, "", time.Unix(0, 0), -1)
}

func (s *Sessions) End(ctx context.Context, w http.ResponseWriter, r *http.Request) error {
	s.Clear(w)

	cookie, err := r.Cookie(CookieName)
	if err != nil {
		return nil
	}
	if err := s.queries.DeleteSession(ctx, HashToken(cookie.Value)); err != nil {
		return fmt.Errorf("delete session: %w", err)
	}
	return nil
}

func (s *Sessions) Resolve(r *http.Request) (db.User, error) {
	cookie, err := r.Cookie(CookieName)
	if err != nil {
		return db.User{}, ErrNoSession
	}
	user, err := s.queries.GetUserBySessionTokenHash(r.Context(), HashToken(cookie.Value))
	if errors.Is(err, pgx.ErrNoRows) {
		return db.User{}, ErrNoSession
	}
	if err != nil {
		return db.User{}, fmt.Errorf("get session user: %w", err)
	}
	return user, nil
}

func ContextWithUser(ctx context.Context, user db.User) context.Context {
	return context.WithValue(ctx, contextKey{}, user)
}

func UserFromContext(ctx context.Context) (db.User, bool) {
	user, ok := ctx.Value(contextKey{}).(db.User)
	return user, ok
}

func (s *Sessions) setCookie(w http.ResponseWriter, value string, expires time.Time, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name:     CookieName,
		Value:    value,
		Path:     "/",
		Expires:  expires,
		MaxAge:   maxAge,
		HttpOnly: true,
		Secure:   s.cookieSecure,
		SameSite: http.SameSiteLaxMode,
	})
}

func HashToken(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
