package config

import "testing"

func setRequired(t *testing.T) {
	t.Helper()
	t.Setenv("DATABASE_URL", "postgres://db")
	t.Setenv("TWITCH_CLIENT_ID", "id")
	t.Setenv("TWITCH_CLIENT_SECRET", "secret")
}

func TestSMTPNeedsSenderAndOrigin(t *testing.T) {
	setRequired(t)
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

func TestDevelopmentNeedsALocalOrigin(t *testing.T) {
	setRequired(t)
	t.Setenv("SMTP_HOST", "")
	t.Setenv("APP_ENV", "development")

	for origin, want := range map[string]bool{
		"":                              true,
		"http://localhost:3000":         true,
		"http://127.0.0.1:3000":         true,
		"https://gamelog.example":       false,
		"https://localhost.example.com": false,
	} {
		t.Setenv("ALLOWED_ORIGIN", origin)
		cfg, err := Load()
		if err != nil || cfg.Development != want {
			t.Errorf("%q: development = %v, err = %v", origin, cfg.Development, err)
		}
	}
}
