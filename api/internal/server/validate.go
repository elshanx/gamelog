package server

import (
	"errors"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"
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
)

var logStatuses = []string{"played", "playing", "backlog"}

var usernamePattern = regexp.MustCompile(`^[a-z0-9_]{3,30}$`)

type signupRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginRequest struct {
	Login    string `json:"login"`
	Password string `json:"password"`
}

func (r signupRequest) validate() error {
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

func (r loginRequest) validate() error {
	if r.Login == "" || r.Password == "" || len(r.Password) > maxPasswordLen {
		return errors.New("login and password are required")
	}
	return nil
}

type logRequest struct {
	Status string `json:"status"`
	Rating *int   `json:"rating"`
	Review string `json:"review"`
}

type updateProfileRequest struct {
	DisplayName *string `json:"displayName"`
	Bio         *string `json:"bio"`
}

func (r logRequest) validate() error {
	switch {
	case !isLogStatus(r.Status):
		return errors.New("status must be played, playing or backlog")
	case r.Rating != nil && (*r.Rating < minRating || *r.Rating > maxRating):
		return errors.New("rating must be between 1 and 10")
	case utf8.RuneCountInString(r.Review) > maxReviewLen:
		return errors.New("review must be at most 10000 characters")
	}
	return nil
}

func (r updateProfileRequest) validate() error {
	switch {
	case r.DisplayName != nil && (*r.DisplayName == "" || utf8.RuneCountInString(*r.DisplayName) > maxDisplayNameLen):
		return errors.New("displayName must be 1-50 characters")
	case r.Bio != nil && utf8.RuneCountInString(*r.Bio) > maxBioLen:
		return errors.New("bio must be at most 300 characters")
	}
	return nil
}

func isLogStatus(status string) bool {
	return slices.Contains(logStatuses, status)
}

func isEmail(email string) bool {
	at := strings.Index(email, "@")
	return len(email) <= maxEmailLen && at > 0 && at < len(email)-1 && !strings.ContainsAny(email, " \t\r\n")
}
