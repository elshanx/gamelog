package server

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/elshanx/gamelog/api/internal/auth"
	"github.com/elshanx/gamelog/api/internal/avatar"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5"
)

const avatarPath = "/avatars/"

func (s *Server) handleUploadAvatar(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	if wait := s.uploads.Attempt(strconv.FormatInt(user.ID, 10)); wait > 0 {
		s.writeRateLimited(w, wait)
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, avatar.MaxBytes))
	var tooLarge *http.MaxBytesError
	switch {
	case errors.As(err, &tooLarge):
		s.writeError(w, http.StatusRequestEntityTooLarge, "body_too_large", "image must be at most 4 MB")
		return
	case err != nil:
		s.writeError(w, http.StatusBadRequest, "invalid_image", "could not read the image")
		return
	}

	processed, err := s.processAvatar(r.Context(), data)
	if errors.Is(err, avatar.ErrInvalidImage) {
		s.writeError(w, http.StatusBadRequest, "invalid_image", err.Error())
		return
	}
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	key, _, err := auth.NewToken()
	if err != nil {
		s.writeInternalError(w, r, err)
		return
	}
	s.setAvatar(w, r, user.ID, avatarPath+key, func(qtx *db.Queries) error {
		return qtx.SaveAvatar(r.Context(), db.SaveAvatarParams{UserID: user.ID, Key: key, Image: processed})
	})
}

func (s *Server) processAvatar(ctx context.Context, data []byte) ([]byte, error) {
	select {
	case s.decodes <- struct{}{}:
		defer func() { <-s.decodes }()
		return avatar.Process(data)
	case <-ctx.Done():
		return nil, fmt.Errorf("wait to process avatar: %w", ctx.Err())
	}
}

func (s *Server) handleRemoveAvatar(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	s.setAvatar(w, r, user.ID, "", func(qtx *db.Queries) error { return qtx.DeleteAvatar(r.Context(), user.ID) })
}

func (s *Server) setAvatar(w http.ResponseWriter, r *http.Request, userID int64, url string, store func(*db.Queries) error) {
	var updated db.User
	err := s.inTx(r.Context(), func(qtx *db.Queries) error {
		var err error
		if updated, err = qtx.SetAvatarURL(r.Context(), db.SetAvatarURLParams{ID: userID, AvatarUrl: url}); err != nil {
			return fmt.Errorf("set avatar url: %w", err)
		}
		return store(qtx)
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("save avatar: %w", err))
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(updated))
}

func (s *Server) handleGetAvatar(w http.ResponseWriter, r *http.Request) {
	key := r.PathValue("key")
	image, err := s.queries.GetAvatar(r.Context(), key)
	if errors.Is(err, pgx.ErrNoRows) {
		s.writeError(w, http.StatusNotFound, "not_found", "avatar not found")
		return
	}
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("get avatar: %w", err))
		return
	}
	header := w.Header()
	header.Set("Content-Type", "image/jpeg")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("Cache-Control", "public, max-age=86400")
	header.Set("ETag", `"`+key+`"`)
	http.ServeContent(w, r, "", time.Time{}, bytes.NewReader(image))
}
