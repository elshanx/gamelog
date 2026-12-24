package theme

import (
	"image"
	"image/color"
	"image/draw"
	"regexp"
	"strconv"
	"testing"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func blocks(colors ...color.RGBA) image.Image {
	img := image.NewRGBA(image.Rect(0, 0, 40*len(colors), 40))
	for i, c := range colors {
		draw.Draw(img, image.Rect(40*i, 0, 40*(i+1), 40), image.NewUniform(c), image.Point{}, draw.Src)
	}
	return img
}

func rgb(r, g, b uint8) color.RGBA {
	return color.RGBA{r, g, b, 255}
}

var syntheticImages = map[string]image.Image{
	"black":        blocks(rgb(0, 0, 0)),
	"white":        blocks(rgb(255, 255, 255)),
	"grey":         blocks(rgb(120, 120, 120)),
	"pure red":     blocks(rgb(255, 0, 0)),
	"dark red":     blocks(rgb(70, 0, 0)),
	"crimson":      blocks(rgb(150, 10, 40), rgb(0, 0, 0)),
	"orange red":   blocks(rgb(190, 60, 10), rgb(230, 90, 30)),
	"red and teal": blocks(rgb(180, 20, 20), rgb(10, 90, 100), rgb(10, 90, 100)),
	"blue":         blocks(rgb(0, 0, 255)),
	"yellow":       blocks(rgb(255, 255, 0)),
	"green":        blocks(rgb(0, 120, 0), rgb(0, 255, 0)),
	"rainbow":      blocks(rgb(255, 0, 0), rgb(255, 255, 0), rgb(0, 255, 0), rgb(0, 0, 255), rgb(255, 0, 255)),
}

func paint(img image.Image) apitypes.Theme {
	return compose(sample(img, artWidth), sample(img, coverWidth))
}

func TestPaletteContrast(t *testing.T) {
	hexColor := regexp.MustCompile(`^#[0-9a-f]{6}$`)
	for name, img := range syntheticImages {
		t.Run(name, func(t *testing.T) {
			p := paint(img)
			for _, value := range []string{p.Deep, p.Panel, p.Accent, p.Soft, p.Ink, p.Mute} {
				if !hexColor.MatchString(value) {
					t.Fatalf("not a hex colour: %+v", p)
				}
			}
			if got := contrast(p.Accent, p.Deep); got < 6 {
				t.Errorf("accent on deep = %.2f, want >= 6", got)
			}
			for label, pair := range map[string][2]string{
				"ink on deep":   {p.Ink, p.Deep},
				"ink on panel":  {p.Ink, p.Panel},
				"mute on deep":  {p.Mute, p.Deep},
				"mute on panel": {p.Mute, p.Panel},
			} {
				if got := contrast(pair[0], pair[1]); got < 4.5 {
					t.Errorf("%s = %.2f, want >= 4.5", label, got)
				}
			}
		})
	}
}

func TestPaletteKeepsRedGamesApart(t *testing.T) {
	crimson, orange := paint(syntheticImages["crimson"]), paint(syntheticImages["orange red"])

	if crimson.Accent == orange.Accent || crimson.Deep == orange.Deep || crimson.Soft == orange.Soft {
		t.Errorf("crimson %+v and orange %+v collapse", crimson, orange)
	}
}

func TestPalettePrefersAnotherStrongHueOverRed(t *testing.T) {
	p := paint(syntheticImages["red and teal"])

	rgbValue, err := strconv.ParseUint(p.Deep[1:], 16, 32)
	if err != nil {
		t.Fatal(err)
	}
	if deep := toOklch(uint8(rgbValue>>16), uint8(rgbValue>>8), uint8(rgbValue)); isRed(deep.h) {
		t.Errorf("deep = %s, want the teal hue", p.Deep)
	}
}
