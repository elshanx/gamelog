package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strconv"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/jackc/pgx/v5/pgxpool"
)

func makeAdmin(t *testing.T, pool *pgxpool.Pool, user testUser) {
	t.Helper()
	if _, err := pool.Exec(context.Background(), "update users set is_admin = true where id = $1", user.self.ID); err != nil {
		t.Fatal(err)
	}
}

func openReport(t *testing.T, ts *httptest.Server, admin testUser, reporter testUser) (apitypes.Report, bool) {
	t.Helper()
	resp := send(t, admin.client, http.MethodGet, ts.URL+"/v1/admin/reports", nil)
	expectStatus(t, resp, http.StatusOK)
	for _, report := range decode[apitypes.ReportList](t, resp).Items {
		if report.Reporter == reporter.self.Username {
			return report, true
		}
	}
	return apitypes.Report{}, false
}

func resolveURL(ts *httptest.Server, report apitypes.Report) string {
	return ts.URL + "/v1/admin/reports/" + strconv.FormatInt(report.ID, 10) + "/resolve"
}

func resolve(t *testing.T, ts *httptest.Server, admin testUser, report apitypes.Report, actions ...string) *http.Response {
	t.Helper()
	return send(t, admin.client, http.MethodPost, resolveURL(ts, report), map[string]any{"actions": append([]string{}, actions...)})
}

func fileReport(t *testing.T, reporter testUser, url string) {
	t.Helper()
	resp := send(t, reporter.client, http.MethodPost, url, apitypes.ReportInput{Reason: apitypes.ReportReason("harassment")})
	expectStatus(t, resp, http.StatusNoContent)
}

func TestAdminRoutesAreForAdminsOnly(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	admin, author, reporter := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	makeAdmin(t, pool, admin)
	fileReport(t, reporter, userURL(ts, author, "/report"))
	report, _ := openReport(t, ts, admin, reporter)

	routes := []struct{ method, url string }{
		{http.MethodGet, ts.URL + "/v1/admin/reports"},
		{http.MethodPost, resolveURL(ts, report)},
	}
	for _, route := range routes {
		body := map[string]any{"actions": []string{"suspend"}}
		expectStatus(t, send(t, newClient(t), route.method, route.url, body), http.StatusUnauthorized)
		expectStatus(t, send(t, author.client, route.method, route.url, body), http.StatusNotFound)
	}
	if _, open := openReport(t, ts, admin, reporter); !open {
		t.Error("a refused request resolved the report")
	}
	resp := send(t, author.client, http.MethodPatch, ts.URL+"/v1/me", map[string]any{"isAdmin": true})
	expectStatus(t, resp, http.StatusBadRequest)
	expectStatus(t, send(t, author.client, http.MethodGet, ts.URL+"/v1/admin/reports", nil), http.StatusNotFound)

	expectStatus(t, resolve(t, ts, admin, report), http.StatusNoContent)
	if _, open := openReport(t, ts, admin, reporter); open {
		t.Error("report still open after dismissing")
	}
	expectStatus(t, resolve(t, ts, admin, report), http.StatusNotFound)
}
