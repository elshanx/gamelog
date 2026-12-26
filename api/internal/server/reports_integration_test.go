package server

import (
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func reportURL(ts *httptest.Server, log apitypes.Log) string {
	return ts.URL + "/v1/logs/" + strconv.FormatInt(log.ID, 10) + "/report"
}

func TestReports(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	games := seedGames(t, pool, 2)
	author, reporter := signUp(t, ts, pool), signUp(t, ts, pool)
	review := putLog(t, ts, author, games[0].slug, map[string]any{"status": "played", "review": "Bad words"})
	unreviewed := putLog(t, ts, author, games[1].slug, map[string]any{"status": "played"})
	spam := apitypes.ReportInput{Reason: apitypes.ReportReason("spam")}

	cases := []struct {
		name   string
		client *http.Client
		url    string
		body   any
		status int
	}{
		{"guest", newClient(t), reportURL(ts, review), spam, http.StatusUnauthorized},
		{"own review", author.client, reportURL(ts, review), spam, http.StatusBadRequest},
		{"unknown reason", reporter.client, reportURL(ts, review), map[string]any{"reason": "boring"}, http.StatusBadRequest},
		{"long details", reporter.client, reportURL(ts, review), map[string]any{"reason": "spam", "details": strings.Repeat("a", 501)}, http.StatusBadRequest},
		{"log without review", reporter.client, reportURL(ts, unreviewed), spam, http.StatusNotFound},
		{"review", reporter.client, reportURL(ts, review), spam, http.StatusNoContent},
		{"review again", reporter.client, reportURL(ts, review), spam, http.StatusConflict},
		{"profile", reporter.client, userURL(ts, author, "/report"), spam, http.StatusNoContent},
		{"profile again", reporter.client, userURL(ts, author, "/report"), spam, http.StatusConflict},
		{"throttled", reporter.client, userURL(ts, author, "/report"), spam, http.StatusTooManyRequests},
	}
	for _, c := range cases {
		if c.name == "throttled" {
			send(t, c.client, http.MethodPost, c.url, c.body)
		}
		resp := send(t, c.client, http.MethodPost, c.url, c.body)
		if resp.StatusCode != c.status {
			t.Errorf("%s: status = %d, want %d, body = %s", c.name, resp.StatusCode, c.status, readBody(t, resp))
		}
	}
}
