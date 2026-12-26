package server

import (
	"fmt"
	"math"
	"net/http"
	"strconv"
	"time"
)

const (
	signupsPerSecond = 2
	signupBurst      = 200
	signupRetry      = time.Second

	resetsPerSecond   = signupsPerSecond
	resetBurst        = signupBurst
	concurrentDecodes = 1
)

func (s *Server) writeRateLimited(w http.ResponseWriter, wait time.Duration) {
	seconds := max(int(math.Ceil(wait.Seconds())), 1)
	w.Header().Set("Retry-After", strconv.Itoa(seconds))
	message := fmt.Sprintf("too many attempts, try again in %s", time.Duration(seconds)*time.Second)
	s.writeError(w, http.StatusTooManyRequests, "rate_limited", message)
}
