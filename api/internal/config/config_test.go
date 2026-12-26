package config

import "testing"

func TestSMTPNeedsSenderAndOrigin(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgres://db")
	t.Setenv("TWITCH_CLIENT_ID", "id")
	t.Setenv("TWITCH_CLIENT_SECRET", "secret")
	t.Setenv("SMTP_HOST", "smtp.example.com")
	t.Setenv("SMTP_FROM", "")
	t.Setenv("ALLOWED_ORIGIN", "")

	if _, err := Load(); err == nil {
		t.Error("loaded without SMTP_FROM")
	}
	t.Setenv("SMTP_FROM", "no-reply@example.com")
	if _, err := Load(); err == nil {
		t.Error("loaded without ALLOWED_ORIGIN")
	}
	t.Setenv("ALLOWED_ORIGIN", "https://gamelog.example")
	if cfg, err := Load(); err != nil || cfg.Development {
		t.Errorf("development = %v, err = %v", cfg.Development, err)
	}
}
