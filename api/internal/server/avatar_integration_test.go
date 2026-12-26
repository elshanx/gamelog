package server

import (
	"bytes"
	"image"
	"image/png"
	"net/http"
	"net/http/httptest"
	"regexp"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
	"github.com/elshanx/gamelog/api/internal/avatar"
)

func pngImage(t *testing.T, width, height int) []byte {
	t.Helper()
	var encoded bytes.Buffer
	if err := png.Encode(&encoded, image.NewRGBA(image.Rect(0, 0, width, height))); err != nil {
		t.Fatal(err)
	}
	return encoded.Bytes()
}

func uploadAvatar(t *testing.T, ts *httptest.Server, client *http.Client, data []byte) *http.Response {
	t.Helper()
	req, err := http.NewRequest(http.MethodPut, ts.URL+"/v1/me/avatar", bytes.NewReader(data))
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "image/png")
	resp, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { resp.Body.Close() })
	return resp
}

func TestAvatarUploadServeReplaceRemove(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	user := signUp(t, ts, pool)
	upload := func() string {
		t.Helper()
		resp := uploadAvatar(t, ts, user.client, pngImage(t, 600, 300))
		expectStatus(t, resp, http.StatusOK)
		url := decode[apitypes.User](t, resp).AvatarURL
		if !regexp.MustCompile(`^/avatars/[A-Za-z0-9_-]{43}$`).MatchString(url) {
			t.Fatalf("avatarUrl = %q", url)
		}
		return ts.URL + "/v1" + url
	}

	first := upload()
	served := send(t, newClient(t), http.MethodGet, first, nil)
	expectStatus(t, served, http.StatusOK)
	header := served.Header
	if header.Get("Content-Type") != "image/jpeg" || header.Get("X-Content-Type-Options") != "nosniff" || header.Get("Cache-Control") != "public, max-age=86400" {
		t.Errorf("headers = %v", header)
	}
	config, format, err := image.DecodeConfig(served.Body)
	if err != nil || format != "jpeg" || config.Width != avatar.Size || config.Height != avatar.Size {
		t.Errorf("served %s %dx%d, err %v", format, config.Width, config.Height, err)
	}
	req, _ := http.NewRequest(http.MethodGet, first, nil)
	req.Header.Set("If-None-Match", header.Get("ETag"))
	cached, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	cached.Body.Close()
	expectStatus(t, cached, http.StatusNotModified)

	second := upload()
	expectStatus(t, send(t, newClient(t), http.MethodGet, first, nil), http.StatusNotFound)

	removed := send(t, user.client, http.MethodDelete, ts.URL+"/v1/me/avatar", nil)
	expectStatus(t, removed, http.StatusOK)
	if got := decode[apitypes.User](t, removed).AvatarURL; got != "" {
		t.Errorf("avatarUrl = %q after removal", got)
	}
	expectStatus(t, send(t, newClient(t), http.MethodGet, second, nil), http.StatusNotFound)
}

func TestAvatarRejectsHostileUploads(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	hugeHeader := pngImage(t, 1, 1)
	copy(hugeHeader[16:24], []byte{0, 0, 0xc3, 0x50, 0, 0, 0xc3, 0x50})

	for name, tt := range map[string]struct {
		data []byte
		want int
	}{
		"script":    {[]byte("<svg onload=alert(1)>"), http.StatusBadRequest},
		"gif":       {[]byte("GIF89a\x01\x00\x01\x00\x00\x00\x00;"), http.StatusBadRequest},
		"empty":     {nil, http.StatusBadRequest},
		"truncated": {pngImage(t, 64, 64)[:40], http.StatusBadRequest},
		"huge":      {hugeHeader, http.StatusBadRequest},
		"too large": {make([]byte, avatar.MaxBytes+1), http.StatusRequestEntityTooLarge},
	} {
		user := signUp(t, ts, pool)
		if resp := uploadAvatar(t, ts, user.client, tt.data); resp.StatusCode != tt.want {
			t.Errorf("%s: status = %d, want %d", name, resp.StatusCode, tt.want)
		}
	}
	expectStatus(t, uploadAvatar(t, ts, newClient(t), pngImage(t, 1, 1)), http.StatusUnauthorized)
}

func TestAvatarUploadsAreLimited(t *testing.T) {
	ts, pool := newTestApp(t, nil)
	user := signUp(t, ts, pool)

	for range 5 {
		expectStatus(t, uploadAvatar(t, ts, user.client, pngImage(t, 2, 2)), http.StatusOK)
	}
	expectRateLimited(t, uploadAvatar(t, ts, user.client, pngImage(t, 2, 2)))
}
