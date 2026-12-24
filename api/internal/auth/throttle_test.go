package auth

import (
	"strconv"
	"sync"
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"
)

func TestLoginThrottleDelaysGrowToACap(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		throttle := NewLoginThrottle()
		for range freeAttempts {
			if wait := throttle.Attempt("Alice"); wait != 0 {
				t.Fatalf("free attempt waited %v", wait)
			}
		}

		for _, want := range []time.Duration{1, 2, 4, 8, 16, 30, 30} {
			want *= time.Second
			if wait := throttle.Attempt("alice"); wait != want {
				t.Fatalf("wait = %v, want %v", wait, want)
			}
			time.Sleep(want / 2)
			if wait := throttle.Attempt("alice"); wait != want-want/2 {
				t.Fatalf("a refused attempt extended the delay to %v", wait)
			}
			time.Sleep(want - want/2)
			if wait := throttle.Attempt("alice"); wait != 0 {
				t.Fatalf("attempt after the delay waited %v", wait)
			}
		}
		if wait := throttle.Attempt("bob"); wait != 0 {
			t.Errorf("another login waited %v", wait)
		}
	})
}

func TestLoginThrottleForgetsOnResetAndAfterIdle(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		throttle := NewLoginThrottle()
		exhaust := func() {
			for range freeAttempts {
				throttle.Attempt("alice")
			}
		}

		exhaust()
		throttle.Reset("ALICE")
		if wait := throttle.Attempt("alice"); wait != 0 {
			t.Errorf("after reset waited %v", wait)
		}
		exhaust()
		time.Sleep(forgetAfter + time.Minute)
		exhaust()
		if wait := throttle.Attempt("alice"); wait != firstDelay {
			t.Errorf("after idle wait = %v, want the first delay again", wait)
		}
	})
}

func TestLoginThrottleCountsParallelAttempts(t *testing.T) {
	throttle := NewLoginThrottle()
	var allowed atomic.Int64
	var wg sync.WaitGroup
	for range 100 {
		wg.Go(func() {
			if throttle.Attempt("alice") == 0 {
				allowed.Add(1)
			}
		})
	}
	wg.Wait()

	if got := allowed.Load(); got != freeAttempts {
		t.Errorf("allowed = %d, want %d", got, freeAttempts)
	}
}

func TestLoginThrottleSharedSlotCannotBeResetByAnotherLogin(t *testing.T) {
	throttle := NewLoginThrottle()
	other := ""
	for i := 0; throttle.slot(other) != throttle.slot("victim"); i++ {
		other = "probe" + strconv.Itoa(i)
	}
	guess := func() {
		for range freeAttempts - 1 {
			throttle.Attempt("victim")
		}
	}

	guess()
	throttle.Attempt(other)
	throttle.Reset(other)

	if wait := throttle.Attempt("victim"); wait == 0 {
		t.Error("a colliding login cleared the delay")
	}
}
