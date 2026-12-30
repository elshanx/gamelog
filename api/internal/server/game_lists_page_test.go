package server

import "testing"

func TestParseCatalogPage(t *testing.T) {
	for value, want := range map[string]int{"": 1, "1": 1, "40": 40, "0": 0, "41": 0, "two": 0} {
		page, ok := parseCatalogPage(value)
		if ok != (want != 0) || ok && page != want {
			t.Errorf("parseCatalogPage(%q) = %d, %v", value, page, ok)
		}
	}
}
