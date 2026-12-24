package server

import (
	"strings"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestSignupRequestValidate(t *testing.T) {
	valid := apitypes.SignupInput{Username: "player_one", Email: "player@example.com", Password: "hunter2hunter2"}

	tests := []struct {
		name    string
		mutate  func(*apitypes.SignupInput)
		wantErr bool
	}{
		{"valid", func(*apitypes.SignupInput) {}, false},
		{"username too short", func(r *apitypes.SignupInput) { r.Username = "ab" }, true},
		{"username too long", func(r *apitypes.SignupInput) { r.Username = strings.Repeat("a", 31) }, true},
		{"username at max length", func(r *apitypes.SignupInput) { r.Username = strings.Repeat("a", 30) }, false},
		{"username uppercase", func(r *apitypes.SignupInput) { r.Username = "Player" }, true},
		{"username with dash", func(r *apitypes.SignupInput) { r.Username = "player-one" }, true},
		{"username with space", func(r *apitypes.SignupInput) { r.Username = "player one" }, true},
		{"email without at", func(r *apitypes.SignupInput) { r.Email = "player.example.com" }, true},
		{"email without local part", func(r *apitypes.SignupInput) { r.Email = "@example.com" }, true},
		{"email without domain", func(r *apitypes.SignupInput) { r.Email = "player@" }, true},
		{"email with space", func(r *apitypes.SignupInput) { r.Email = "pla yer@example.com" }, true},
		{"email too long", func(r *apitypes.SignupInput) { r.Email = strings.Repeat("a", 250) + "@b.co" }, true},
		{"password too short", func(r *apitypes.SignupInput) { r.Password = "1234567" }, true},
		{"password at min length", func(r *apitypes.SignupInput) { r.Password = "12345678" }, false},
		{"password too long", func(r *apitypes.SignupInput) { r.Password = strings.Repeat("a", 129) }, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := valid
			tt.mutate(&req)
			if err := validateSignup(req); (err != nil) != tt.wantErr {
				t.Errorf("validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestLoginRequestValidate(t *testing.T) {
	tests := []struct {
		name    string
		req     apitypes.LoginInput
		wantErr bool
	}{
		{"valid", apitypes.LoginInput{Login: "player_one", Password: "secret"}, false},
		{"missing login", apitypes.LoginInput{Password: "secret"}, true},
		{"missing password", apitypes.LoginInput{Login: "player_one"}, true},
		{"password too long", apitypes.LoginInput{Login: "player_one", Password: strings.Repeat("a", 129)}, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := validateLogin(tt.req); (err != nil) != tt.wantErr {
				t.Errorf("validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
