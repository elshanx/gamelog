package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
)

type Config struct {
	DatabaseURL        string
	Port               string
	CookieSecure       bool
	AllowedOrigin      string
	TwitchClientID     string
	TwitchClientSecret string
}

func Load() (Config, error) {
	cfg := Config{
		DatabaseURL:        os.Getenv("DATABASE_URL"),
		Port:               getenv("PORT", "8080"),
		AllowedOrigin:      getenv("ALLOWED_ORIGIN", "http://localhost:3000"),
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

	return cfg, nil
}

func getenv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
