package server

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
	"unicode"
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
	}
	return validatePassword("password", r.Password)
}

func validatePassword(label, password string) error {
	switch {
	case len(password) < minPasswordLen:
		return fmt.Errorf("%s must be at least 8 characters", label)
	case len(password) > maxPasswordLen:
		return fmt.Errorf("%s must be at most 128 characters", label)
	case !isText(password):
		return fmt.Errorf("%s contains characters that are not allowed", label)
	}
	return nil
}

func validateLogin(r apitypes.LoginInput) error {
	if r.Login == "" || r.Password == "" || len(r.Password) > maxPasswordLen {
		return errors.New("login and password are required")
	}
	if !isText(r.Login, r.Password) {
		return errors.New("login or password contains characters that are not allowed")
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
	case hasControl(r.Review, newlinesAndTabs):
		return errors.New("review contains control characters")
	}
	return nil
}

func validateProfile(r apitypes.ProfileInput) error {
	switch {
	case r.DisplayName != nil && (*r.DisplayName == "" || utf8.RuneCountInString(*r.DisplayName) > maxDisplayNameLen):
		return errors.New("displayName must be 1-50 characters")
	case r.DisplayName != nil && !isDisplayName(*r.DisplayName):
		return errors.New("displayName must have visible characters and no control or direction override characters")
	case r.Bio != nil && utf8.RuneCountInString(*r.Bio) > maxBioLen:
		return errors.New("bio must be at most 300 characters")
	case r.Bio != nil && hasControl(*r.Bio, newlinesAndTabs):
		return errors.New("bio contains control characters")
	}
	return nil
}

func isEmail(email string) bool {
	at := strings.Index(email, "@")
	return len(email) <= maxEmailLen && at > 0 && at < len(email)-1 && !strings.ContainsFunc(email, isSpaceOrControl)
}

func isSpaceOrControl(r rune) bool {
	return unicode.IsSpace(r) || unicode.IsControl(r)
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
		if !isText(slug) {
			return errors.New("slugs contain characters that are not allowed")
		}
		if seen[slug] {
			return fmt.Errorf("duplicate game: %s", slug)
		}
		seen[slug] = true
	}
	return nil
}
