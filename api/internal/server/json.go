package server

import (
	"bytes"
	"cmp"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"strings"
	"unicode/utf8"

	"github.com/elshanx/gamelog/api/internal/apitypes"
)

const maxBodyBytes = 1 << 20

func (s *Server) writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		s.logger.Error("encode response", "error", err)
	}
}

func (s *Server) writeError(w http.ResponseWriter, status int, code, message string) {
	s.writeJSON(w, status, apitypes.ErrorBody{Error: apitypes.ErrorDetail{Code: code, Message: message}})
}

func (s *Server) writeInternalError(w http.ResponseWriter, r *http.Request, err error) {
	s.logger.Error("internal error", "method", r.Method, "path", r.URL.Path, "error", err)
	s.writeError(w, http.StatusInternalServerError, "internal", "internal server error")
}

func (s *Server) decodeJSON(w http.ResponseWriter, r *http.Request, dst any) bool {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	var tooLarge *http.MaxBytesError
	problem := ""
	switch {
	case errors.As(err, &tooLarge):
		s.writeError(w, http.StatusRequestEntityTooLarge, "body_too_large", "request body too large")
		return false
	case errors.Is(err, os.ErrDeadlineExceeded):
		problem = "timed out reading the request body"
	case err != nil:
		problem = "could not read the request body"
	default:
		problem = decodeBody(body, dst)
	}
	if problem != "" {
		s.writeError(w, http.StatusBadRequest, "invalid_json", problem)
		return false
	}
	return true
}

func decodeBody(body []byte, dst any) string {
	if !utf8.Valid(body) {
		return "request body is not valid UTF-8"
	}
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(dst); err != nil {
		return decodeProblem(err)
	}
	if !errors.Is(decoder.Decode(&json.RawMessage{}), io.EOF) {
		return "unexpected data after JSON body"
	}
	return ""
}

func decodeProblem(err error) string {
	if errors.Is(err, io.EOF) {
		return "request body is empty"
	}
	var wrongType *json.UnmarshalTypeError
	if errors.As(err, &wrongType) {
		return cmp.Or(wrongType.Field, "request body") + " has the wrong type"
	}
	if field, found := strings.CutPrefix(err.Error(), "json: unknown field "); found {
		return "unknown field " + field
	}
	return "request body is not valid JSON"
}
