package server

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

const (
	minPasswordLen = 8
	maxPasswordLen = 128
	maxEmailLen    = 254

	maxDisplayNameLen = 50
	maxBioLen         = 300
	maxReviewLen      = 10000
	minRating         = 1
	maxRating         = 10
	maxFavourites     = 4
)

var usernamePattern = regexp.MustCompile(`^[a-z0-9_]{3,30}$`)

func validateSignup(r apitypes.SignupInput) error {
	switch {
	case !usernamePattern.MatchString(r.Username):
		return errors.New("username must be 3-30 characters of lowercase letters, digits or underscores")
	case !isEmail(r.Email):
		return errors.New("email is invalid")
	case len(r.Password) < minPasswordLen:
		return errors.New("password must be at least 8 characters")
	case len(r.Password) > maxPasswordLen:
		return errors.New("password must be at most 128 characters")
	}
	return nil
}

func validateLogin(r apitypes.LoginInput) error {
	if r.Login == "" || r.Password == "" || len(r.Password) > maxPasswordLen {
		return errors.New("login and password are required")
	}
	return nil
}

func validateLog(r apitypes.LogInput) error {
	switch {
	case !r.Status.Valid():
		return errors.New("status must be played, playing or backlog")
	case r.Rating != nil && (*r.Rating < minRating || *r.Rating > maxRating):
		return errors.New("rating must be between 1 and 10")
	case utf8.RuneCountInString(r.Review) > maxReviewLen:
		return errors.New("review must be at most 10000 characters")
	}
	return nil
}

func validateProfile(r apitypes.ProfileInput) error {
	switch {
	case r.DisplayName != nil && (*r.DisplayName == "" || utf8.RuneCountInString(*r.DisplayName) > maxDisplayNameLen):
		return errors.New("displayName must be 1-50 characters")
	case r.Bio != nil && utf8.RuneCountInString(*r.Bio) > maxBioLen:
		return errors.New("bio must be at most 300 characters")
	}
	return nil
}

func isEmail(email string) bool {
	at := strings.Index(email, "@")
	return len(email) <= maxEmailLen && at > 0 && at < len(email)-1 && !strings.ContainsAny(email, " \t\r\n")
}

func validateFavourites(r apitypes.FavouritesInput) error {
	switch {
	case r.Slugs == nil:
		return errors.New("slugs is required")
	case len(r.Slugs) > maxFavourites:
		return errors.New("at most 4 favourites")
	}
	seen := make(map[string]bool, len(r.Slugs))
	for _, slug := range r.Slugs {
		if seen[slug] {
			return fmt.Errorf("duplicate game: %s", slug)
		}
		seen[slug] = true
	}
	return nil
}
