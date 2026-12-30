package config

import (
	"errors"
	"fmt"
	"net/mail"
	"net/url"
	"os"
	"strconv"

	"github.com/elshanx/gamelog/api/internal/mailer"
)

type Config struct {
	DatabaseURL        string
	Port               string
	CookieSecure       bool
	AllowedOrigin      string
	TwitchClientID     string
	TwitchClientSecret string
	Development        bool
	SMTP               mailer.SMTP
}

func Load() (Config, error) {
	cfg := Config{
		DatabaseURL:        os.Getenv("DATABASE_URL"),
		Port:               getenv("PORT", "8080"),
		AllowedOrigin:      getenv("ALLOWED_ORIGIN", "http://localhost:4310"),
		TwitchClientID:     os.Getenv("TWITCH_CLIENT_ID"),
		TwitchClientSecret: os.Getenv("TWITCH_CLIENT_SECRET"),
	}
	if cfg.DatabaseURL == "" {
		return Config{}, errors.New("DATABASE_URL is required")
	}
	if cfg.TwitchClientID == "" {
		return Config{}, errors.New("TWITCH_CLIENT_ID is required")
	}
	if cfg.TwitchClientSecret == "" {
		return Config{}, errors.New("TWITCH_CLIENT_SECRET is required")
	}

	cookieSecure, err := strconv.ParseBool(getenv("COOKIE_SECURE", "false"))
	if err != nil {
		return Config{}, fmt.Errorf("parse COOKIE_SECURE: %w", err)
	}
	cfg.CookieSecure = cookieSecure
	cfg.Development = os.Getenv("APP_ENV") == "development" && isLocal(cfg.AllowedOrigin)

	cfg.SMTP, err = loadSMTP()
	if err != nil {
		return Config{}, err
	}

	return cfg, nil
}

func isLocal(origin string) bool {
	parsed, err := url.Parse(origin)
	return err == nil && mailer.IsLoopback(parsed.Hostname())
}

func loadSMTP() (mailer.SMTP, error) {
	smtp := mailer.SMTP{
		Host:     os.Getenv("SMTP_HOST"),
		Port:     getenv("SMTP_PORT", "587"),
		Username: os.Getenv("SMTP_USERNAME"),
		Password: os.Getenv("SMTP_PASSWORD"),
		From:     os.Getenv("SMTP_FROM"),
	}
	if smtp.Host == "" {
		return smtp, nil
	}
	if _, err := mail.ParseAddress(smtp.From); err != nil {
		return smtp, errors.New("SMTP_FROM must be an email address when SMTP_HOST is set")
	}
	if os.Getenv("ALLOWED_ORIGIN") == "" {
		return smtp, errors.New("ALLOWED_ORIGIN is required when SMTP_HOST is set, email links point to it")
	}
	return smtp, nil
}

func getenv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
