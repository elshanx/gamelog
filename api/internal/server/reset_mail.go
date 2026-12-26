package server

import (
	"context"
	"fmt"
	"log/slog"

	"github.com/elshanx/gamelog/api/internal/config"
)

const (
	resetSubject = "Reset your gamelog password"
	resetBody    = "Open this link to choose a new password. It works once and expires in one hour.\n\n%s\n\nIf you did not ask for this, ignore this email. Your password stays the same.\n"
)

type resetSender func(ctx context.Context, email, link string) error

func newResetSender(cfg config.Config, logger *slog.Logger) resetSender {
	switch {
	case cfg.SMTP.Host != "":
		return func(ctx context.Context, email, link string) error {
			return cfg.SMTP.Send(ctx, email, resetSubject, fmt.Sprintf(resetBody, link))
		}
	case cfg.Development:
		return func(_ context.Context, _, link string) error {
			logger.Info("password reset link, logged because APP_ENV=development", "link", link)
			return nil
		}
	default:
		logger.Warn("password reset is disabled: set SMTP_HOST, or APP_ENV=development to log links")
		return nil
	}
}
