package server

import (
	"strings"
	"unicode"
	"unicode/utf8"
)

const newlinesAndTabs = "\n\r\t"

func isText(values ...string) bool {
	for _, value := range values {
		if !utf8.ValidString(value) || strings.ContainsRune(value, 0) {
			return false
		}
	}
	return true
}

func hasControl(value, allowed string) bool {
	return strings.ContainsFunc(value, func(r rune) bool {
		return unicode.IsControl(r) && !strings.ContainsRune(allowed, r)
	})
}

func isDisplayName(name string) bool {
	return !strings.ContainsFunc(name, breaksLayout) && strings.ContainsFunc(name, isVisible)
}

func breaksLayout(r rune) bool {
	bidiOverride := (r >= '\u202a' && r <= '\u202e') || (r >= '\u2066' && r <= '\u2069')
	return bidiOverride || unicode.IsControl(r) || unicode.In(r, unicode.Zl, unicode.Zp)
}

func isVisible(r rune) bool {
	return unicode.In(r, unicode.L, unicode.N, unicode.P, unicode.S) && !unicode.Is(unicode.Other_Default_Ignorable_Code_Point, r)
}
