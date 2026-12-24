package theme

const (
	minAccentContrast = 6
	softLightness     = 0.885
	widestChroma      = 0.37
)

func deepTone(shade cluster, colourfulness float64) oklch {
	if isRed(shade.h) {
		return oklch{
			l: clamp(0.165+(shade.l-0.36)*0.6, 0.14, 0.195),
			c: clamp(0.052+(shade.c-0.1)*0.9, 0.024, 0.078) * colourfulness,
			h: shade.h,
		}
	}
	return oklch{0.165, clamp(shade.c*0.85, 0.028, 0.062) * colourfulness, shade.h}
}

func maxChroma(l, h float64) float64 {
	c := oklch{l, widestChroma, h}
	for c.c > 0 && !c.inGamut() {
		c.c -= 0.002
	}
	return max(c.c, 0)
}

func redSoftChroma(vivid cluster) float64 {
	return clamp(vivid.c/0.2, 0.72, 1) * maxChroma(softLightness, vivid.h)
}

func accentTone(vivid cluster, deep string) oklch {
	accent := oklch{accentLightness(vivid.h), clamp(vivid.c*1.35, 0.14, 0.215), vivid.h}
	if isRed(vivid.h) {
		accent.l = clamp(0.7+(vivid.l-0.51), 0.69, 0.765)
		accent.c = clamp(0.175+(vivid.c-0.155)*1.5, 0.14, 0.235)
	}
	for contrast(accent.hex(), deep) < minAccentContrast && accent.l < 1 {
		accent.l += 0.01
	}
	return accent
}

func softTone(vivid cluster, accent oklch) oklch {
	if isRed(vivid.h) {
		return oklch{softLightness, redSoftChroma(vivid), vivid.h}
	}
	return oklch{softLightness, min(accent.c, 0.085), vivid.h}
}
