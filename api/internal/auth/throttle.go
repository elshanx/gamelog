package auth

import (
	"hash/maphash"
	"strings"
	"sync"
	"time"
)

const (
	throttleSlots = 1 << 16
	freeAttempts  = 5
	firstDelay    = time.Second
	maxDelay      = 30 * time.Second
	maxDoublings  = 5
	forgetAfter   = 15 * time.Minute
)

type attempts struct {
	login  uint64
	shared bool
	count  int
	until  time.Time
}

type LoginThrottle struct {
	mu    sync.Mutex
	seed  maphash.Seed
	slots []attempts
}

func NewLoginThrottle() *LoginThrottle {
	return &LoginThrottle{seed: maphash.MakeSeed(), slots: make([]attempts, throttleSlots)}
}

func (t *LoginThrottle) Attempt(login string) time.Duration {
	t.mu.Lock()
	defer t.mu.Unlock()
	slot, hash, now := t.slot(login), t.hash(login), time.Now()
	if wait := slot.until.Sub(now); wait > 0 {
		return wait
	}
	if now.Sub(slot.until) > forgetAfter {
		*slot = attempts{}
	}
	if slot.count == 0 {
		slot.login = hash
	}
	slot.shared = slot.shared || slot.login != hash
	slot.count++
	slot.until = now.Add(delayAfter(slot.count))
	return 0
}

func (t *LoginThrottle) Reset(login string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if slot := t.slot(login); slot.login == t.hash(login) && !slot.shared {
		*slot = attempts{}
	}
}

func (t *LoginThrottle) slot(login string) *attempts {
	return &t.slots[t.hash(login)%throttleSlots]
}

func (t *LoginThrottle) hash(login string) uint64 {
	return maphash.String(t.seed, strings.ToLower(login))
}

func delayAfter(count int) time.Duration {
	if count < freeAttempts {
		return 0
	}
	return min(firstDelay<<min(count-freeAttempts, maxDoublings), maxDelay)
}
