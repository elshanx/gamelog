package server

import "net/http"

type routeErrorWriter struct {
	http.ResponseWriter
	server   *Server
	replaced bool
}

func (w *routeErrorWriter) WriteHeader(status int) {
	switch status {
	case http.StatusNotFound:
		w.replaced = true
		w.server.writeError(w.ResponseWriter, status, "not_found", "not found")
	case http.StatusMethodNotAllowed:
		w.replaced = true
		w.server.writeError(w.ResponseWriter, status, "method_not_allowed", "method not allowed")
	default:
		w.ResponseWriter.WriteHeader(status)
	}
}

func (w *routeErrorWriter) Write(body []byte) (int, error) {
	if w.replaced {
		return len(body), nil
	}
	return w.ResponseWriter.Write(body)
}

func (s *Server) routeErrorsAsJSON(mux *http.ServeMux) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if _, pattern := mux.Handler(r); pattern == "" {
			w = &routeErrorWriter{ResponseWriter: w, server: s}
		}
		mux.ServeHTTP(w, r)
	})
}
