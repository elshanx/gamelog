package theme

import (
	"cmp"
	"math"
	"slices"
)

const (
	hueBins  = 24
	binWidth = 360 / hueBins
)

type cluster struct {
	score, h, l, c float64
}

type bin struct {
	w, x, y, l, c float64
}

func (b bin) plus(other bin) bin {
	return bin{b.w + other.w, b.x + other.x, b.y + other.y, b.l + other.l, b.c + other.c}
}

func clusters(samples []oklch, weigh func(oklch) float64) []cluster {
	var bins [hueBins]bin
	for _, s := range samples {
		w := weigh(s)
		if w == 0 {
			continue
		}
		b := &bins[int(s.h/binWidth)%hueBins]
		b.w += w
		b.x += w * math.Cos(s.h*math.Pi/180)
		b.y += w * math.Sin(s.h*math.Pi/180)
		b.l += w * s.l
		b.c += w * s.c
	}

	var ranked []cluster
	for i := range bins {
		var sum bin
		var score float64
		for offset, share := range []float64{0.6, 1, 0.6} {
			b := bins[(i+offset+hueBins-1)%hueBins]
			sum = sum.plus(b)
			score += b.w * share
		}
		if score == 0 {
			continue
		}
		h := degrees(sum.x, sum.y)
		if peak := bins[i]; isRed(h) && peak.w > 0 {
			h = degrees(peak.x, peak.y)
		}
		ranked = append(ranked, cluster{score, h, sum.l / sum.w, sum.c / sum.w})
	}
	slices.SortStableFunc(ranked, func(a, b cluster) int { return cmp.Compare(b.score, a.score) })
	return ranked
}

func isRed(h float64) bool {
	return h >= 10 && h < 50
}

func hueGap(a, b float64) float64 {
	return math.Abs(math.Mod(a-b+540, 360) - 180)
}

var neutral = cluster{h: 260, c: 0.03}

func choose(ranked []cluster, share float64, fallback cluster, apart func(float64) bool) cluster {
	if len(ranked) == 0 {
		return fallback
	}
	top := ranked[0]
	if !isRed(top.h) {
		return top
	}
	for _, c := range ranked {
		if !isRed(c.h) && hueGap(c.h, top.h) >= 60 && c.score >= top.score*share && apart(c.h) {
			return c
		}
	}
	return top
}
