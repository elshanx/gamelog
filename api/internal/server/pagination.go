package server

import (
	"encoding/base64"
	"errors"
	"strconv"
	"strings"
	"time"
)

const pageSize = 20

var errInvalidCursor = errors.New("invalid cursor")

type page[T any] struct {
	Items      []T     `json:"items"`
	NextCursor *string `json:"nextCursor"`
}

type cursor struct {
	updatedAt time.Time
	id        int64
}

func (c cursor) encode() string {
	raw := strconv.FormatInt(c.updatedAt.UnixMicro(), 10) + "." + strconv.FormatInt(c.id, 10)
	return base64.RawURLEncoding.EncodeToString([]byte(raw))
}

func decodeCursor(encoded string) (cursor, error) {
	decoded, err := base64.RawURLEncoding.DecodeString(encoded)
	if err != nil {
		return cursor{}, errInvalidCursor
	}
	micros, id, found := strings.Cut(string(decoded), ".")
	if !found {
		return cursor{}, errInvalidCursor
	}
	parsedMicros, microsErr := strconv.ParseInt(micros, 10, 64)
	parsedID, idErr := strconv.ParseInt(id, 10, 64)
	if microsErr != nil || idErr != nil || parsedID <= 0 {
		return cursor{}, errInvalidCursor
	}
	return cursor{updatedAt: time.UnixMicro(parsedMicros), id: parsedID}, nil
}
