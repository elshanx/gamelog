package auth

import (
	"context"
	"errors"
	"runtime"
	"testing"
	"time"
)

func TestHashingWaitsForASlotAndHonoursContext(t *testing.T) {
	hash, err := HashPassword(context.Background(), "password123")
	if err != nil {
		t.Fatal(err)
	}
	slots := int64(runtime.GOMAXPROCS(0))
	if err := hashSlots.Acquire(context.Background(), slots); err != nil {
		t.Fatal(err)
	}
	defer hashSlots.Release(slots)
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()

	if _, err := HashPassword(ctx, "password123"); !errors.Is(err, context.DeadlineExceeded) {
		t.Errorf("hash error = %v, want deadline exceeded", err)
	}
	if _, err := VerifyPassword(ctx, "password123", hash); !errors.Is(err, context.DeadlineExceeded) {
		t.Errorf("verify error = %v, want deadline exceeded", err)
	}
}
