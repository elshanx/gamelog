package theme

import (
	"bytes"
	"context"
	"image"
	"image/jpeg"
	"io"
	"net/http"
	"testing"
)

type roundTrip func(*http.Request) (*http.Response, error)

func (f roundTrip) RoundTrip(r *http.Request) (*http.Response, error) {
	return f(r)
}

func jpegBytes(t *testing.T, img image.Image) []byte {
	t.Helper()
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, img, nil); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func serving(status int, body []byte, requested *[]string) *Painter {
	return NewPainter(roundTrip(func(r *http.Request) (*http.Response, error) {
		*requested = append(*requested, r.URL.String())
		header := http.Header{"Location": {"https://example.com/elsewhere.jpg"}}
		return &http.Response{StatusCode: status, Header: header, Body: io.NopCloser(bytes.NewReader(body))}, nil
	}))
}

const (
	artURL   = "https://images.igdb.com/igdb/image/upload/t_1080p/art.jpg"
	coverURL = "https://images.igdb.com/igdb/image/upload/t_cover_big/cover.jpg"
)

func TestPaintSamplesSmallSizes(t *testing.T) {
	var requested []string
	painter := serving(http.StatusOK, jpegBytes(t, syntheticImages["blue"]), &requested)

	if _, err := painter.Paint(context.Background(), artURL, coverURL); err != nil {
		t.Fatal(err)
	}

	want := []string{
		"https://images.igdb.com/igdb/image/upload/t_logo_med/art.jpg",
		"https://images.igdb.com/igdb/image/upload/t_cover_small/cover.jpg",
	}
	if len(requested) != 2 || requested[0] != want[0] || requested[1] != want[1] {
		t.Errorf("requested = %v, want %v", requested, want)
	}
}

func TestPaintRejectsUnsafeImages(t *testing.T) {
	small := jpegBytes(t, syntheticImages["blue"])
	huge := jpegBytes(t, image.NewGray(image.Rect(0, 0, 2000, 1100)))

	for name, tt := range map[string]struct {
		url    string
		status int
		body   []byte
		calls  int
	}{
		"plain http":     {"http://images.igdb.com/a.jpg", http.StatusOK, small, 0},
		"other host":     {"https://images.igdb.com.example.com/a.jpg", http.StatusOK, small, 0},
		"redirect":       {artURL, http.StatusFound, small, 1},
		"not found":      {artURL, http.StatusNotFound, small, 1},
		"not a jpeg":     {artURL, http.StatusOK, []byte("nope"), 1},
		"too many px":    {artURL, http.StatusOK, huge, 1},
		"too many bytes": {artURL, http.StatusOK, append(small, make([]byte, maxImageBytes)...), 1},
	} {
		t.Run(name, func(t *testing.T) {
			var requested []string

			_, err := serving(tt.status, tt.body, &requested).Paint(context.Background(), tt.url, "")

			if err == nil {
				t.Error("want error")
			}
			if len(requested) != tt.calls {
				t.Errorf("requests = %v, want %d", requested, tt.calls)
			}
		})
	}
}
