package theme

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"image"
	"image/jpeg"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

const (
	imageHost     = "images.igdb.com"
	fetchTimeout  = 5 * time.Second
	maxImageBytes = 2 << 20
	maxPixels     = 2 << 20
	artWidth      = 120
	coverWidth    = 60
)

var errImage = errors.New("unacceptable image")

var smallSizes = strings.NewReplacer("/t_1080p/", "/t_logo_med/", "/t_cover_big/", "/t_cover_small/")

type Painter struct {
	httpClient *http.Client
}

func NewPainter(transport http.RoundTripper) *Painter {
	return &Painter{httpClient: &http.Client{
		Transport: transport,
		Timeout:   fetchTimeout,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}}
}

func (p *Painter) Paint(ctx context.Context, artworkURL, coverURL string) (apitypes.Theme, error) {
	art, err := p.samples(ctx, artworkURL, artWidth)
	if err != nil {
		return apitypes.Theme{}, fmt.Errorf("artwork: %w", err)
	}
	cover, err := p.samples(ctx, coverURL, coverWidth)
	if err != nil {
		return apitypes.Theme{}, fmt.Errorf("cover: %w", err)
	}
	return compose(art, cover), nil
}

func (p *Painter) samples(ctx context.Context, source string, width int) ([]oklch, error) {
	if source == "" {
		return nil, nil
	}
	img, err := p.fetch(ctx, smallSizes.Replace(source))
	if err != nil {
		return nil, err
	}
	return sample(img, width), nil
}

func (p *Painter) fetch(ctx context.Context, source string) (image.Image, error) {
	parsed, err := url.Parse(source)
	if err != nil {
		return nil, fmt.Errorf("parse image url: %w", err)
	}
	if parsed.Scheme != "https" || parsed.Host != imageHost {
		return nil, fmt.Errorf("%w: url is not https on %s", errImage, imageHost)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, parsed.String(), nil)
	if err != nil {
		return nil, fmt.Errorf("build image request: %w", err)
	}
	resp, err := p.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("fetch image: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("%w: status %d", errImage, resp.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(resp.Body, maxImageBytes+1))
	if err != nil {
		return nil, fmt.Errorf("read image: %w", err)
	}
	return decodeImage(data)
}

func decodeImage(data []byte) (image.Image, error) {
	if len(data) > maxImageBytes {
		return nil, fmt.Errorf("%w: larger than %d bytes", errImage, maxImageBytes)
	}
	config, err := jpeg.DecodeConfig(bytes.NewReader(data))
	if err != nil {
		return nil, fmt.Errorf("read image dimensions: %w", err)
	}
	if config.Width <= 0 || config.Height <= 0 || config.Width*config.Height > maxPixels {
		return nil, fmt.Errorf("%w: %dx%d", errImage, config.Width, config.Height)
	}
	img, err := jpeg.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, fmt.Errorf("decode image: %w", err)
	}
	return img, nil
}
