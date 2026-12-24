package server

import (
	"maps"
	"sync"
	"time"
)

const (
	retryAfter  = 5 * time.Minute
	maxFailures = 1000
)

type failures struct {
	mu      sync.Mutex
	retryAt map[string]time.Time
}

func (f *failures) blocked(key string) bool {
	f.mu.Lock()
	defer f.mu.Unlock()
	return time.Now().Before(f.retryAt[key])
}

func (f *failures) record(key string) {
	f.mu.Lock()
	defer f.mu.Unlock()
	now := time.Now()
	if len(f.retryAt) >= maxFailures {
		maps.DeleteFunc(f.retryAt, func(_ string, at time.Time) bool { return now.After(at) })
		if len(f.retryAt) >= maxFailures {
			clear(f.retryAt)
		}
	}
	f.retryAt[key] = now.Add(retryAfter)
}
