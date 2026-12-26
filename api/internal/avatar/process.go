package avatar

import (
	"bytes"
	"errors"
	"fmt"
	"image"
	"image/color"
	"image/jpeg"
	_ "image/png"

	"golang.org/x/image/draw"
	_ "golang.org/x/image/webp"
)

const (
	Size      = 256
	MaxBytes  = 4 << 20
	maxPixels = 25_000_000
	quality   = 85
)

var ErrInvalidImage = errors.New("image must be a JPEG, PNG or WebP of at most 25 megapixels")

var background = color.RGBA{R: 0x1d, G: 0x20, B: 0x26, A: 0xff}

func Process(data []byte) ([]byte, error) {
	config, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || config.Width < 1 || config.Height < 1 || config.Width > maxPixels/config.Height {
		return nil, ErrInvalidImage
	}
	source, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, ErrInvalidImage
	}

	square := image.NewRGBA(image.Rect(0, 0, Size, Size))
	draw.Draw(square, square.Bounds(), image.NewUniform(background), image.Point{}, draw.Src)
	draw.CatmullRom.Scale(square, square.Bounds(), source, centerSquare(source.Bounds()), draw.Over, nil)
	if format == "jpeg" {
		square = upright(square, orientation(data))
	}

	var encoded bytes.Buffer
	if err := jpeg.Encode(&encoded, square, &jpeg.Options{Quality: quality}); err != nil {
		return nil, fmt.Errorf("encode avatar: %w", err)
	}
	return encoded.Bytes(), nil
}

func centerSquare(bounds image.Rectangle) image.Rectangle {
	side := min(bounds.Dx(), bounds.Dy())
	corner := bounds.Min.Add(image.Pt((bounds.Dx()-side)/2, (bounds.Dy()-side)/2))
	return image.Rectangle{Min: corner, Max: corner.Add(image.Pt(side, side))}
}
