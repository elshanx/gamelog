package server

import (
	"bufio"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func expectError(t *testing.T, resp *http.Response, status int, code, message string) {
	t.Helper()
	expectStatus(t, resp, status)
	got := decode[apitypes.ErrorBody](t, resp).Error
	if got.Code != code || got.Message != message {
		t.Errorf("error = %+v, want %s %q", got, code, message)
	}
}

func TestDecodeErrorsHideInternals(t *testing.T) {
	ts := newTestServer(t)

	for name, c := range map[string]struct{ body, want string }{
		"syntax":           {`{"login":`, "request body is not valid JSON"},
		"wrong type":       {`{"login":1}`, "login has the wrong type"},
		"not an object":    {`[]`, "request body has the wrong type"},
		"unknown field":    {`{"admin":true}`, `unknown field "admin"`},
		"trailing brace":   {`{"login":"a","password":"b"}}`, "unexpected data after JSON body"},
		"trailing bracket": {`{"login":"a","password":"b"}]x`, "unexpected data after JSON body"},
		"empty":            {``, "request body is empty"},
	} {
		t.Run(name, func(t *testing.T) {
			resp := sendRaw(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", c.body)
			expectError(t, resp, http.StatusBadRequest, "invalid_json", c.want)
		})
	}
}

func TestReadTimeoutHidesAddresses(t *testing.T) {
	_, srv, _ := startGameTestApp(t)
	ts := httptest.NewUnstartedServer(srv.Handler())
	ts.Config.ReadTimeout = 200 * time.Millisecond
	ts.Start()
	t.Cleanup(ts.Close)

	conn, err := net.Dial("tcp", ts.Listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	io.WriteString(conn, "POST /v1/auth/login HTTP/1.1\r\nHost: x\r\nContent-Length: 99\r\n\r\n{\"login\"")
	resp, err := http.ReadResponse(bufio.NewReader(conn), nil)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)

	if !strings.Contains(string(body), `"message":"timed out reading the request body"`) {
		t.Errorf("body = %s", body)
	}
}

func TestRouterErrorsAreJSON(t *testing.T) {
	ts := newTestServer(t)

	expectError(t, send(t, newClient(t), http.MethodGet, ts.URL+"/nope", nil), http.StatusNotFound, "not_found", "not found")
	resp := send(t, newClient(t), http.MethodPost, ts.URL+"/v1/feed", nil)
	if allow := resp.Header.Get("Allow"); !strings.Contains(allow, http.MethodGet) {
		t.Errorf("Allow = %q", allow)
	}
	expectError(t, resp, http.StatusMethodNotAllowed, "method_not_allowed", "method not allowed")
}
