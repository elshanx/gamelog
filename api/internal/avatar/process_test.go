package avatar

import (
	"bytes"
	"encoding/base64"
	"encoding/binary"
	"image"
	"image/color"
	"image/draw"
	"image/jpeg"
	"testing"
)

const tinyWebP = "UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=="

func rotatedPhoneJPEG(t *testing.T) []byte {
	t.Helper()
	photo := image.NewRGBA(image.Rect(0, 0, 64, 64))
	draw.Draw(photo, image.Rect(0, 0, 32, 64), image.NewUniform(color.RGBA{R: 255, A: 255}), image.Point{}, draw.Src)
	draw.Draw(photo, image.Rect(32, 0, 64, 64), image.NewUniform(color.RGBA{B: 255, A: 255}), image.Point{}, draw.Src)
	var encoded bytes.Buffer
	if err := jpeg.Encode(&encoded, photo, nil); err != nil {
		t.Fatal(err)
	}
	exif := []byte(exifHeader + "MM\x00*\x00\x00\x00\x08\x00\x01\x01\x12\x00\x03\x00\x00\x00\x01\x00\x06\x00\x00\x00\x00\x00\x00GPS-SECRET")
	segment := binary.BigEndian.AppendUint16([]byte{0xff, 0xe1}, uint16(len(exif)+2))
	data := encoded.Bytes()
	return append(append(append([]byte{}, data[:2]...), append(segment, exif...)...), data[2:]...)
}

func TestProcessTurnsPhotosUprightAndStripsMetadata(t *testing.T) {
	out, err := Process(rotatedPhoneJPEG(t))
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(out, []byte("Exif")) || bytes.Contains(out, []byte("GPS-SECRET")) {
		t.Error("metadata survived")
	}
	picture, err := jpeg.Decode(bytes.NewReader(out))
	if err != nil {
		t.Fatal(err)
	}
	topR, _, topB, _ := picture.At(Size/2, Size/8).RGBA()
	bottomR, _, bottomB, _ := picture.At(Size/2, Size*7/8).RGBA()
	if topR < topB || bottomB < bottomR {
		t.Errorf("not rotated: top %d/%d, bottom %d/%d", topR, topB, bottomR, bottomB)
	}
}

func TestProcessAcceptsWebP(t *testing.T) {
	data, err := base64.StdEncoding.DecodeString(tinyWebP)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := Process(data); err != nil {
		t.Fatal(err)
	}
}

func TestProcessRejectsOversizedWebPCanvas(t *testing.T) {
	bomb := []byte("RIFF\x16\x00\x00\x00WEBPVP8X\x0a\x00\x00\x00\x00\x00\x00\x00\xff\x3f\x00\xff\x3f\x00")
	if _, err := Process(bomb); err != ErrInvalidImage {
		t.Errorf("err = %v", err)
	}
}

func TestOrientationIgnoresBrokenExif(t *testing.T) {
	for _, data := range [][]byte{
		nil,
		[]byte("\xff\xd8\xff\xe1\xff\xff"),
		[]byte("\xff\xd8\xff\xe1\x00\x0aExif\x00\x00MM"),
		[]byte("\xff\xd8\xff\xe1\x00\x10Exif\x00\x00II*\x00\xff\xff\xff\xff"),
	} {
		if got := orientation(data); got != 1 {
			t.Errorf("orientation(%q) = %d", data, got)
		}
	}
}
