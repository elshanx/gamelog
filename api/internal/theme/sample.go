package theme

import "image"

func sample(img image.Image, width int) []oklch {
	bounds := img.Bounds()
	width = min(width, bounds.Dx())
	height := max(1, (bounds.Dy()*width+bounds.Dx()/2)/bounds.Dx())

	samples := make([]oklch, 0, width*height)
	for y := range height {
		for x := range width {
			samples = append(samples, average(img, image.Rect(
				x*bounds.Dx()/width, y*bounds.Dy()/height,
				(x+1)*bounds.Dx()/width, max((y+1)*bounds.Dy()/height, y*bounds.Dy()/height+1),
			).Add(bounds.Min)))
		}
	}
	return samples
}

func average(img image.Image, area image.Rectangle) oklch {
	var r, g, b, n uint32
	for y := area.Min.Y; y < area.Max.Y; y++ {
		for x := area.Min.X; x < area.Max.X; x++ {
			pr, pg, pb, _ := img.At(x, y).RGBA()
			r, g, b, n = r+pr>>8, g+pg>>8, b+pb>>8, n+1
		}
	}
	return toOklch(uint8((r+n/2)/n), uint8((g+n/2)/n), uint8((b+n/2)/n))
}
