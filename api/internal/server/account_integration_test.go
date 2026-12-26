package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func changePassword(t *testing.T, ts *httptest.Server, client *http.Client, current, next string) *http.Response {
	t.Helper()
	body := apitypes.PasswordChangeInput{CurrentPassword: current, NewPassword: next}
	return send(t, client, http.MethodPut, ts.URL+"/v1/me/password", body)
}

func deleteAccount(t *testing.T, ts *httptest.Server, client *http.Client, secret string) *http.Response {
	t.Helper()
	return send(t, client, http.MethodDelete, ts.URL+"/v1/me", apitypes.DeleteAccountInput{Password: secret})
}

func TestChangePassword(t *testing.T) {
	ts, box := newResetApp(t)
	user := signUp(t, ts, box.srv.pool)
	other := secondSession(t, ts, user.self.Username)
	token := issueToken(t, ts, box, user.self.Email)

	expectStatus(t, changePassword(t, ts, newClient(t), password, "a-brand-new-password"), http.StatusUnauthorized)
	wrong := changePassword(t, ts, user.client, "not-my-password", "a-brand-new-password")
	expectStatus(t, wrong, http.StatusForbidden)
	if got := errorCode(t, wrong); got != "wrong_password" {
		t.Errorf("code = %q", got)
	}
	expectStatus(t, changePassword(t, ts, user.client, password, "short"), http.StatusBadRequest)
	expectStatus(t, changePassword(t, ts, user.client, password, "a-brand-new-password"), http.StatusOK)

	if got := meStatus(t, ts, user.client); got != http.StatusOK {
		t.Errorf("own session status = %d, want 200", got)
	}
	if got := meStatus(t, ts, other); got != http.StatusUnauthorized {
		t.Errorf("other session status = %d, want 401", got)
	}
	if got := loginStatus(t, ts, user.self.Username, "a-brand-new-password"); got != http.StatusOK {
		t.Errorf("new password status = %d", got)
	}
	expectStatus(t, confirmReset(t, ts, token, "yet-another-password"), http.StatusBadRequest)
}

func TestPasswordConfirmationIsThrottled(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	user := signUp(t, ts, pool)

	for range 5 {
		expectStatus(t, deleteAccount(t, ts, user.client, "guess-guess"), http.StatusForbidden)
	}
	expectRateLimited(t, deleteAccount(t, ts, user.client, password))
	expectRateLimited(t, changePassword(t, ts, user.client, password, "a-brand-new-password"))
}

func TestDeleteAccountRemovesEverythingOfTheUser(t *testing.T) {
	ts, box := newResetApp(t)
	pool := box.srv.pool
	games := seedGames(t, pool, 2)
	leaving, staying := signUp(t, ts, pool), signUp(t, ts, pool)
	own := putLog(t, ts, leaving, games[0].slug, map[string]any{"status": "played", "rating": 8, "review": "mine"})
	kept := putLog(t, ts, staying, games[1].slug, map[string]any{"status": "played"})
	for client, path := range map[*http.Client]string{
		leaving.client: "/v1/logs/" + itoa(kept.ID) + "/like",
		staying.client: "/v1/logs/" + itoa(own.ID) + "/like",
	} {
		expectStatus(t, send(t, client, http.MethodPut, ts.URL+path, nil), http.StatusNoContent)
	}
	expectStatus(t, send(t, leaving.client, http.MethodPut, ts.URL+"/v1/users/"+staying.self.Username+"/follow", nil), http.StatusNoContent)
	expectStatus(t, send(t, staying.client, http.MethodPut, ts.URL+"/v1/users/"+leaving.self.Username+"/follow", nil), http.StatusNoContent)
	expectStatus(t, send(t, leaving.client, http.MethodPut, ts.URL+"/v1/me/favourites", apitypes.FavouritesInput{Slugs: []string{games[0].slug}}), http.StatusNoContent)
	expectStatus(t, uploadAvatar(t, ts, leaving.client, pngImage(t, 8, 8)), http.StatusOK)
	issueToken(t, ts, box, leaving.self.Email)

	expectStatus(t, deleteAccount(t, ts, newClient(t), password), http.StatusUnauthorized)
	expectStatus(t, deleteAccount(t, ts, leaving.client, "not-my-password"), http.StatusForbidden)
	removed := deleteAccount(t, ts, leaving.client, password)
	expectStatus(t, removed, http.StatusNoContent)

	if cookies := removed.Cookies(); len(cookies) != 1 || cookies[0].MaxAge >= 0 {
		t.Errorf("cookie not cleared: %+v", cookies)
	}
	for name, query := range map[string]string{
		"users":           "select count(*) from users where id = $1",
		"sessions":        "select count(*) from sessions where user_id = $1",
		"logs":            "select count(*) from logs where user_id = $1",
		"favourites":      "select count(*) from favourites where user_id = $1",
		"follows":         "select count(*) from follows where follower_id = $1 or followee_id = $1",
		"log_likes":       "select count(*) from log_likes where user_id = $1",
		"password_resets": "select count(*) from password_resets where user_id = $1",
		"user_avatars":    "select count(*) from user_avatars where user_id = $1",
	} {
		var count int
		if err := pool.QueryRow(context.Background(), query, leaving.self.ID).Scan(&count); err != nil {
			t.Fatal(err)
		}
		if count != 0 {
			t.Errorf("%s still has %d rows", name, count)
		}
	}
	if got := loginStatus(t, ts, leaving.self.Username, password); got != http.StatusUnauthorized {
		t.Errorf("login status = %d", got)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, ts.URL+"/v1/users/"+leaving.self.Username, nil), http.StatusNotFound)
	if got := meStatus(t, ts, staying.client); got != http.StatusOK {
		t.Errorf("other user status = %d", got)
	}
}
