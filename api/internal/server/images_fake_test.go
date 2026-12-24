package server

import (
	"image"
	"image/color"
	"image/draw"
	"image/jpeg"
	"net/http"
	"net/http/httptest"
	"net/url"
	"slices"
	"sync"
	"testing"
)

type fakeImages struct {
	gate
	mu        sync.Mutex
	status    int
	requested []string
	host      *url.URL
}

func newFakeImages(t *testing.T) *fakeImages {
	t.Helper()
	fake := &fakeImages{status: http.StatusOK}
	img := image.NewRGBA(image.Rect(0, 0, 160, 90))
	draw.Draw(img, img.Bounds(), image.NewUniform(color.RGBA{20, 90, 160, 255}), image.Point{}, draw.Src)

	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		fake.mu.Lock()
		fake.requested = append(fake.requested, r.URL.Path)
		fake.mu.Unlock()
		fake.wait(r)

		fake.mu.Lock()
		defer fake.mu.Unlock()
		w.WriteHeader(fake.status)
		if err := jpeg.Encode(w, img, nil); err != nil {
			t.Errorf("encode image: %v", err)
		}
	}))
	t.Cleanup(upstream.Close)

	host, err := url.Parse(upstream.URL)
	if err != nil {
		t.Fatal(err)
	}
	fake.host = host
	return fake
}

func (f *fakeImages) RoundTrip(r *http.Request) (*http.Response, error) {
	local := r.Clone(r.Context())
	local.URL.Scheme, local.URL.Host = f.host.Scheme, f.host.Host
	return http.DefaultTransport.RoundTrip(local)
}

func (f *fakeImages) respond(status int) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.status = status
}

func (f *fakeImages) paths() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return slices.Clone(f.requested)
}
