package server

import (
	"errors"
	"regexp"
	"strings"
)

const (
	minPasswordLen = 8
	maxPasswordLen = 128
	maxEmailLen    = 254
)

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

func isEmail(email string) bool {
	at := strings.Index(email, "@")
	return len(email) <= maxEmailLen && at > 0 && at < len(email)-1 && !strings.ContainsAny(email, " \t\r\n")
}
