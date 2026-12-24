package server

import (
	"context"
	"fmt"
	"runtime/debug"
	"sync"
	"time"

	"golang.org/x/sync/singleflight"
)

const sharedTimeout = 15 * time.Second

type detached struct {
	flights singleflight.Group
	running sync.WaitGroup
	ctx     context.Context
	stop    context.CancelFunc
}

func newDetached() *detached {
	ctx, stop := context.WithCancel(context.Background())
	return &detached{ctx: ctx, stop: stop}
}

func (s *Server) Drain(ctx context.Context) {
	done := make(chan struct{})
	go func() {
		s.shared.running.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-ctx.Done():
		s.shared.stop()
		<-done
	}
	s.shared.stop()
}

func share[T any](ctx context.Context, d *detached, key string, work func(context.Context) (T, error)) (T, error) {
	d.running.Add(1)
	result := d.flights.DoChan(key, func() (value any, err error) {
		defer func() {
			if recovered := recover(); recovered != nil {
				err = fmt.Errorf("panic in shared work %q: %v\n%s", key, recovered, debug.Stack())
			}
		}()
		workCtx, cancel := context.WithTimeout(d.ctx, sharedTimeout)
		defer cancel()
		return work(workCtx)
	})

	var zero T
	select {
	case done := <-result:
		d.running.Done()
		if done.Err != nil {
			return zero, done.Err
		}
		return done.Val.(T), nil
	case <-ctx.Done():
		go func() {
			<-result
			d.running.Done()
		}()
		return zero, fmt.Errorf("%w: %w", errUpstream, ctx.Err())
	}
}
