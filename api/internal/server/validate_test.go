package server

import (
	"strings"
	"testing"
)

func TestSignupRequestValidate(t *testing.T) {
	valid := signupRequest{Username: "player_one", Email: "player@example.com", Password: "hunter2hunter2"}

	tests := []struct {
		name    string
		mutate  func(*signupRequest)
		wantErr bool
	}{
		{"valid", func(*signupRequest) {}, false},
		{"username too short", func(r *signupRequest) { r.Username = "ab" }, true},
		{"username too long", func(r *signupRequest) { r.Username = strings.Repeat("a", 31) }, true},
		{"username at max length", func(r *signupRequest) { r.Username = strings.Repeat("a", 30) }, false},
		{"username uppercase", func(r *signupRequest) { r.Username = "Player" }, true},
		{"username with dash", func(r *signupRequest) { r.Username = "player-one" }, true},
		{"username with space", func(r *signupRequest) { r.Username = "player one" }, true},
		{"email without at", func(r *signupRequest) { r.Email = "player.example.com" }, true},
		{"email without local part", func(r *signupRequest) { r.Email = "@example.com" }, true},
		{"email without domain", func(r *signupRequest) { r.Email = "player@" }, true},
		{"email with space", func(r *signupRequest) { r.Email = "pla yer@example.com" }, true},
		{"email too long", func(r *signupRequest) { r.Email = strings.Repeat("a", 250) + "@b.co" }, true},
		{"password too short", func(r *signupRequest) { r.Password = "1234567" }, true},
		{"password at min length", func(r *signupRequest) { r.Password = "12345678" }, false},
		{"password too long", func(r *signupRequest) { r.Password = strings.Repeat("a", 129) }, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := valid
			tt.mutate(&req)
			if err := req.validate(); (err != nil) != tt.wantErr {
				t.Errorf("validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestLoginRequestValidate(t *testing.T) {
	tests := []struct {
		name    string
		req     loginRequest
		wantErr bool
	}{
		{"valid", loginRequest{Login: "player_one", Password: "secret"}, false},
		{"missing login", loginRequest{Password: "secret"}, true},
		{"missing password", loginRequest{Login: "player_one"}, true},
		{"password too long", loginRequest{Login: "player_one", Password: strings.Repeat("a", 129)}, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := tt.req.validate(); (err != nil) != tt.wantErr {
				t.Errorf("validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
