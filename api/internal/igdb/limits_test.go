package igdb

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"sync"
	"testing"
	"time"
)

type heldUpstream struct {
	mu       sync.Mutex
	arrivals []time.Time
	release  chan struct{}
}

func (u *heldUpstream) arrived() []time.Time {
	u.mu.Lock()
	defer u.mu.Unlock()
	return slices.Clone(u.arrivals)
}

func newHeldClient(t *testing.T, holdToken bool) (*Client, *heldUpstream) {
	t.Helper()
	upstream := &heldUpstream{release: make(chan struct{})}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /token", func(w http.ResponseWriter, _ *http.Request) {
		if holdToken {
			<-upstream.release
		}
		io.WriteString(w, `{"access_token":"token","expires_in":3600}`)
	})
	mux.HandleFunc("POST /games", func(w http.ResponseWriter, _ *http.Request) {
		upstream.mu.Lock()
		upstream.arrivals = append(upstream.arrivals, time.Now())
		upstream.mu.Unlock()
		<-upstream.release
		io.WriteString(w, `[]`)
	})
	server := httptest.NewServer(mux)
	t.Cleanup(server.Close)
	t.Cleanup(sync.OnceFunc(func() {
		select {
		case <-upstream.release:
		default:
			close(upstream.release)
		}
	}))
	return NewClient("id", "secret", server.URL+"/token", server.URL), upstream
}

func TestRequestsStayWithinIGDBLimits(t *testing.T) {
	client, upstream := newHeldClient(t, false)
	var wg sync.WaitGroup
	for range 12 {
		wg.Go(func() {
			if _, err := client.Search(context.Background(), "x"); err != nil {
				t.Error(err)
			}
		})
	}

	time.Sleep(maxInFlight*requestInterval + 500*time.Millisecond)
	if got := len(upstream.arrived()); got != maxInFlight {
		t.Errorf("requests in flight = %d, want %d", got, maxInFlight)
	}
	close(upstream.release)
	wg.Wait()

	arrivals := upstream.arrived()
	for i := range len(arrivals) - 4 {
		if gap := arrivals[i+4].Sub(arrivals[i]); gap < 900*time.Millisecond {
			t.Errorf("5 requests within %v, want at most 4 a second", gap)
		}
	}
}

func TestHangingTokenEndpointFailsEveryCallerInTime(t *testing.T) {
	client, _ := newHeldClient(t, true)
	client.timeout = 500 * time.Millisecond

	start := time.Now()
	var wg sync.WaitGroup
	for range 5 {
		wg.Go(func() {
			if _, err := client.Search(context.Background(), "x"); err == nil {
				t.Error("search succeeded without a token")
			}
		})
	}
	wg.Wait()

	if took := time.Since(start); took > 2*time.Second {
		t.Errorf("callers waited %v", took)
	}
}
