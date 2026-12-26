package avatar

import (
	"bytes"
	"encoding/binary"
	"image"
)

const (
	orientationTag = 0x0112
	exifHeader     = "Exif\x00\x00"
)

func orientation(data []byte) int {
	for at := 2; at+4 <= len(data) && data[at] == 0xff; {
		marker, length := data[at+1], int(binary.BigEndian.Uint16(data[at+2:]))
		end := at + 2 + length
		if marker == 0xda || length < 2 || end > len(data) {
			break
		}
		if segment := data[at+4 : end]; marker == 0xe1 && bytes.HasPrefix(segment, []byte(exifHeader)) {
			return tiffOrientation(segment[len(exifHeader):])
		}
		at = end
	}
	return 1
}

func tiffOrientation(tiff []byte) int {
	if len(tiff) < 8 {
		return 1
	}
	var order binary.ByteOrder = binary.BigEndian
	if string(tiff[:2]) == "II" {
		order = binary.LittleEndian
	}
	offset := int64(order.Uint32(tiff[4:]))
	if offset+2 > int64(len(tiff)) {
		return 1
	}
	entries := int(order.Uint16(tiff[offset:]))
	for i, at := 0, int(offset)+2; i < entries && at+12 <= len(tiff); i, at = i+1, at+12 {
		if order.Uint16(tiff[at:]) == orientationTag {
			return int(order.Uint16(tiff[at+8:]))
		}
	}
	return 1
}

func upright(square *image.RGBA, value int) *image.RGBA {
	if value < 2 || value > 8 {
		return square
	}
	last := square.Bounds().Dx() - 1
	turned := image.NewRGBA(square.Bounds())
	for y := range last + 1 {
		for x := range last + 1 {
			turned.SetRGBA(x, y, square.RGBAAt(sourcePoint(value, x, y, last)))
		}
	}
	return turned
}

func sourcePoint(value, x, y, last int) (int, int) {
	switch value {
	case 2:
		return last - x, y
	case 3:
		return last - x, last - y
	case 4:
		return x, last - y
	case 5:
		return y, x
	case 6:
		return y, last - x
	case 7:
		return last - y, last - x
	default:
		return last - y, x
	}
}
