package theme

import (
	"slices"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

func isShade(s oklch) bool {
	return s.l < 0.5 && s.c > 0.025
}

func accentLightness(h float64) float64 {
	switch {
	case h >= 70 && h < 115:
		return 0.87
	case h >= 115 && h < 230:
		return 0.81
	case h >= 230 && h < 300:
		return 0.75
	default:
		return 0.71
	}
}

func clamp(v, low, high float64) float64 {
	return min(high, max(low, v))
}

func shadeWeight(s oklch) float64 {
	if isShade(s) {
		return s.c + 0.06
	}
	return 0
}

func vividWeight(s oklch) float64 {
	if s.c > 0.07 && s.l > 0.4 && s.l < 0.93 {
		return s.c
	}
	return 0
}

func compose(art, cover []oklch) apitypes.Theme {
	all := slices.Concat(art, art, cover)
	shaded := 0
	for _, s := range all {
		if isShade(s) {
			shaded++
		}
	}
	coloured := float64(shaded) / float64(max(len(all), 1))

	shade := choose(clusters(all, shadeWeight), 0.6, neutral, func(float64) bool { return true })
	vivid := choose(clusters(all, vividWeight), 0.3, shade, func(h float64) bool { return hueGap(h, shade.h) >= 40 })

	deep := deepTone(shade, clamp(coloured/0.12, 0.25, 1))
	accent := accentTone(vivid, deep.hex())

	return apitypes.Theme{
		Deep:   deep.hex(),
		Panel:  oklch{deep.l + 0.067, deep.c * 1.1, shade.h}.hex(),
		Accent: accent.hex(),
		Soft:   softTone(vivid, accent).hex(),
		Ink:    oklch{0.968, 0.01, shade.h}.hex(),
		Mute:   oklch{0.84, 0.028, shade.h}.hex(),
	}
}
