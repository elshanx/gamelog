package theme

import (
	"fmt"
	"math"
	"strconv"
)

type oklch struct {
	l, c, h float64
}

func linear(v float64) float64 {
	if v <= 0.04045 {
		return v / 12.92
	}
	return math.Pow((v+0.055)/1.055, 2.4)
}

func gamma(v float64) float64 {
	if v <= 0.0031308 {
		return v * 12.92
	}
	return 1.055*math.Pow(v, 1/2.4) - 0.055
}

func toOklch(r, g, b uint8) oklch {
	lr, lg, lb := linear(float64(r)/255), linear(float64(g)/255), linear(float64(b)/255)
	l := math.Cbrt(0.4122214708*lr + 0.5363325363*lg + 0.0514459929*lb)
	m := math.Cbrt(0.2119034982*lr + 0.6806995451*lg + 0.1073969566*lb)
	s := math.Cbrt(0.0883024619*lr + 0.2817188376*lg + 0.6299787005*lb)
	lightness := 0.2104542553*l + 0.793617785*m - 0.0040720468*s
	a := 1.9779984951*l - 2.428592205*m + 0.4505937099*s
	bb := 0.0259040371*l + 0.7827717662*m - 0.808675766*s
	return oklch{lightness, math.Hypot(a, bb), degrees(a, bb)}
}

func degrees(x, y float64) float64 {
	return math.Mod(math.Atan2(y, x)*180/math.Pi+360, 360)
}

func (c oklch) linearRGB() [3]float64 {
	a := c.c * math.Cos(c.h*math.Pi/180)
	b := c.c * math.Sin(c.h*math.Pi/180)
	l := math.Pow(c.l+0.3963377774*a+0.2158037573*b, 3)
	m := math.Pow(c.l-0.1055613458*a-0.0638541728*b, 3)
	s := math.Pow(c.l-0.0894841775*a-1.291485548*b, 3)
	return [3]float64{
		4.0767416621*l - 3.3077115913*m + 0.2309699292*s,
		-1.2684380046*l + 2.6097574011*m - 0.3413193965*s,
		-0.0041960863*l - 0.7034186147*m + 1.707614701*s,
	}
}

func (c oklch) inGamut() bool {
	for _, v := range c.linearRGB() {
		if v < -0.0005 || v > 1.0005 {
			return false
		}
	}
	return true
}

func (c oklch) hex() string {
	for c.c > 0 && !c.inGamut() {
		c.c -= 0.004
	}
	c.c = max(c.c, 0)
	var channels [3]int
	for i, v := range c.linearRGB() {
		channels[i] = int(math.Round(min(1, max(0, gamma(max(v, 0)))) * 255))
	}
	return fmt.Sprintf("#%02x%02x%02x", channels[0], channels[1], channels[2])
}

func luminance(hexColor string) float64 {
	value, _ := strconv.ParseUint(hexColor[1:], 16, 32)
	channel := func(shift int) float64 { return linear(float64(value>>shift&0xff) / 255) }
	return 0.2126*channel(16) + 0.7152*channel(8) + 0.0722*channel(0)
}

func contrast(a, b string) float64 {
	first, second := luminance(a), luminance(b)
	return (max(first, second) + 0.05) / (min(first, second) + 0.05)
}
