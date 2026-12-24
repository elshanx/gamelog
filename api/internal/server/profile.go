package server

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/db"
	"github.com/jackc/pgx/v5/pgtype"
)

func (s *Server) handlePatchMe(w http.ResponseWriter, r *http.Request) {
	user, ok := s.requireUser(w, r)
	if !ok {
		return
	}
	var req apitypes.ProfileInput
	if !s.decodeJSON(w, r, &req) {
		return
	}
	if req.DisplayName != nil {
		trimmed := strings.TrimSpace(*req.DisplayName)
		req.DisplayName = &trimmed
	}
	if err := validateProfile(req); err != nil {
		s.writeError(w, http.StatusBadRequest, "validation_error", err.Error())
		return
	}

	updated, err := s.queries.UpdateUserProfile(r.Context(), db.UpdateUserProfileParams{
		ID:          user.ID,
		DisplayName: optionalText(req.DisplayName),
		Bio:         optionalText(req.Bio),
	})
	if err != nil {
		s.writeInternalError(w, r, fmt.Errorf("update profile: %w", err))
		return
	}
	s.writeJSON(w, http.StatusOK, newSelfResponse(updated))
}

func optionalText(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}
