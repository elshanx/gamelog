package server

import (
	"encoding/base64"
	"errors"
	"testing"
	"time"
)

func TestCursorRoundTrip(t *testing.T) {
	updatedAt := time.Date(2026, 3, 4, 5, 6, 7, 123456000, time.UTC)

	decoded, err := decodeCursor(cursor{updatedAt: updatedAt, id: 42}.encode())
	if err != nil {
		t.Fatalf("decode: %v", err)
	}
	if !decoded.updatedAt.Equal(updatedAt) || decoded.id != 42 {
		t.Errorf("decoded = %+v", decoded)
	}
}

func TestDecodeCursorRejectsInvalid(t *testing.T) {
	encode := base64.RawURLEncoding.EncodeToString

	tests := map[string]string{
		"not base64":   "!!!",
		"no separator": encode([]byte("12345")),
		"not numbers":  encode([]byte("abc.def")),
		"zero id":      encode([]byte("100.0")),
		"negative id":  encode([]byte("100.-5")),
		"before 1970":  encode([]byte("-1000000000000000000.1")),
		"after 9999":   encode([]byte("9223372036854775807.1")),
		"padded":       cursor{updatedAt: time.Now(), id: 1}.encode() + "=",
		"empty":        "",
	}
	for name, raw := range tests {
		t.Run(name, func(t *testing.T) {
			if _, err := decodeCursor(raw); !errors.Is(err, errInvalidCursor) {
				t.Errorf("err = %v, want errInvalidCursor", err)
			}
		})
	}
}
