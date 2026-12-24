package server

import (
	"net/http"
	"strings"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func sendRaw(t *testing.T, client *http.Client, method, url, body string) *http.Response {
	t.Helper()
	req, err := http.NewRequest(method, url, strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, url, err)
	}
	t.Cleanup(func() { resp.Body.Close() })
	return resp
}

func TestRejectsBadText(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	games := seedGames(t, pool, 1)
	paintSeeded(t, pool, games)
	user := signUp(t, ts, pool)
	logPath := "/v1/games/" + games[0].slug + "/log"

	for name, c := range map[string]struct {
		method, path, body string
		want               int
	}{
		"NUL in path":          {"GET", "/v1/users/%00", "", 404},
		"bad UTF-8 in path":    {"GET", "/v1/games/%ff", "", 404},
		"NUL in query":         {"GET", "/v1/games/search?q=%00", "", 400},
		"bad UTF-8 in query":   {"GET", "/v1/games/search?q=%ff", "", 400},
		"bad UTF-8 in body":    {"PUT", logPath, "{\"status\":\"played\",\"review\":\"a\xff\"}", 400},
		"NUL in review":        {"PUT", logPath, `{"status":"played","review":"a\u0000"}`, 400},
		"bell in review":       {"PUT", logPath, `{"status":"played","review":"a\u0007"}`, 400},
		"newlines in review":   {"PUT", logPath, `{"status":"played","review":"a\r\nb\tc"}`, 200},
		"NUL in bio":           {"PATCH", "/v1/me", `{"bio":"a\u0000"}`, 400},
		"escape in bio":        {"PATCH", "/v1/me", `{"bio":"a\u001b[31m"}`, 400},
		"zero width name":      {"PATCH", "/v1/me", `{"displayName":"\u200b\u200d"}`, 400},
		"invisible letter":     {"PATCH", "/v1/me", `{"displayName":"\u3164"}`, 400},
		"bidi override name":   {"PATCH", "/v1/me", `{"displayName":"\u202egnp"}`, 400},
		"newline in name":      {"PATCH", "/v1/me", `{"displayName":"a\nb"}`, 400},
		"NUL login":            {"POST", "/v1/auth/login", `{"login":"a\u0000","password":"password123"}`, 400},
		"NUL favourite":        {"PUT", "/v1/me/favourites", `{"slugs":["a\u0000"]}`, 400},
		"no-break space email": {"POST", "/v1/auth/signup", `{"username":"spacey_mail","email":"a\u00a0b@c.co","password":"password123"}`, 400},
		"form feed email":      {"POST", "/v1/auth/signup", `{"username":"spacey_mail","email":"a\fb@c.co","password":"password123"}`, 400},
	} {
		t.Run(name, func(t *testing.T) {
			expectStatus(t, sendRaw(t, user.client, c.method, ts.URL+c.path, c.body), c.want)
		})
	}
}

func TestDisplayNameAcceptsEveryScript(t *testing.T) {
	ts, pool, _ := newGameTestApp(t)
	user := signUp(t, ts, pool)

	for _, name := range []string{"👨\u200d👩\u200d👧", "❤\ufe0f", "محمد", "שלום\u200f", "Jose\u0301 Ñ", "می\u200cخواهم"} {
		resp := send(t, user.client, http.MethodPatch, ts.URL+"/v1/me", apitypes.ProfileInput{DisplayName: &name})
		expectStatus(t, resp, http.StatusOK)
		if got := decode[apitypes.User](t, resp).DisplayName; got != name {
			t.Errorf("displayName = %q, want %q", got, name)
		}
	}
}
