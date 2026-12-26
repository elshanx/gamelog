package server

import (
	"net/http"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func TestHiddenReviewStaysWithItsAuthor(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	game := seedGames(t, pool, 1)[0]
	admin, author, reporter := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	makeAdmin(t, pool, admin)
	review := putLog(t, ts, author, game.slug, map[string]any{"status": "playing", "review": "Bad words"})
	fileReport(t, reporter, reportURL(ts, review))
	report, open := openReport(t, ts, admin, reporter)
	if !open || report.Review != "Bad words" || report.GameSlug != game.slug {
		t.Fatalf("report = %+v", report)
	}

	expectStatus(t, resolve(t, ts, admin, report, "hide_review"), http.StatusNoContent)

	if ids := pageIDs(t, reporter.client, ts.URL+"/v1/games/"+game.slug+"/logs"); len(ids) != 0 {
		t.Errorf("unrated hidden review still listed: %v", ids)
	}
	resp := send(t, reporter.client, http.MethodGet, userURL(ts, author, "/logs"), nil)
	expectStatus(t, resp, http.StatusOK)
	public := decode[apitypes.LogPage](t, resp).Items[0]
	if public.Review != "" || !public.ReviewHidden {
		t.Errorf("public log = %+v", public)
	}
	saved := putLog(t, ts, author, game.slug, map[string]any{"status": "played", "review": "Bad words"})
	if saved.Review != "Bad words" || !saved.ReviewHidden {
		t.Errorf("author's log = %+v", saved)
	}
}

func TestRemovingPhotoAndBio(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	admin, author, reporter := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	makeAdmin(t, pool, admin)
	expectStatus(t, send(t, author.client, http.MethodPatch, ts.URL+"/v1/me", map[string]any{"bio": "Rude"}), http.StatusOK)
	uploaded := uploadAvatar(t, ts, author.client, pngImage(t, 64, 64))
	expectStatus(t, uploaded, http.StatusOK)
	photo := ts.URL + "/v1" + decode[apitypes.User](t, uploaded).AvatarURL
	fileReport(t, reporter, userURL(ts, author, "/report"))
	report, _ := openReport(t, ts, admin, reporter)

	expectStatus(t, resolve(t, ts, admin, report, "hide_review"), http.StatusBadRequest)
	expectStatus(t, resolve(t, ts, admin, report, "remove_photo", "remove_bio"), http.StatusNoContent)

	after := getProfile(t, newClient(t), userURL(ts, author, ""))
	if after.User.Bio != "" || after.User.AvatarURL != "" {
		t.Errorf("user = %+v", after.User)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, photo, nil), http.StatusNotFound)
}

func TestSuspensionLocksTheAccountAndHidesIt(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	game := seedGames(t, pool, 1)[0]
	admin, author, reporter := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	makeAdmin(t, pool, admin)
	review := putLog(t, ts, author, game.slug, map[string]any{"status": "played", "rating": 2, "review": "Bad words"})
	fileReport(t, reporter, reportURL(ts, review))
	report, _ := openReport(t, ts, admin, reporter)

	expectStatus(t, resolve(t, ts, admin, report, "suspend"), http.StatusNoContent)

	expectStatus(t, send(t, author.client, http.MethodGet, ts.URL+"/v1/me", nil), http.StatusUnauthorized)
	login := func(password string) *http.Response {
		return send(t, newClient(t), http.MethodPost, ts.URL+"/v1/auth/login", apitypes.LoginInput{Login: author.self.Username, Password: password})
	}
	expectStatus(t, login("wrong-password-here"), http.StatusUnauthorized)
	expectStatus(t, login("correct-horse-battery"), http.StatusForbidden)
	expectStatus(t, send(t, newClient(t), http.MethodGet, userURL(ts, author, ""), nil), http.StatusNotFound)
	expectStatus(t, send(t, reporter.client, http.MethodPut, likeURL(ts, review), nil), http.StatusNotFound)
	if ids := pageIDs(t, newClient(t), ts.URL+"/v1/games/"+game.slug+"/logs"); len(ids) != 0 {
		t.Errorf("reviews = %v", ids)
	}
}

func TestAdminsCannotBeSuspended(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	admin, other, reporter := signUp(t, ts, pool), signUp(t, ts, pool), signUp(t, ts, pool)
	makeAdmin(t, pool, admin)
	makeAdmin(t, pool, other)
	fileReport(t, reporter, userURL(ts, other, "/report"))
	report, _ := openReport(t, ts, admin, reporter)

	expectStatus(t, resolve(t, ts, admin, report, "remove_bio", "suspend"), http.StatusForbidden)

	if _, open := openReport(t, ts, admin, reporter); !open {
		t.Error("a failed resolution closed the report")
	}
	expectStatus(t, send(t, other.client, http.MethodGet, ts.URL+"/v1/me", nil), http.StatusOK)
}
