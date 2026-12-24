package igdb

import (
	"slices"
	"testing"
)

func image(id string, kind, width, height int) apiImage {
	return apiImage{ImageID: id, ArtworkType: kind, Width: width, Height: height}
}

func withAlpha(i apiImage) apiImage {
	i.AlphaChannel = true
	return i
}

func TestChooseArtwork(t *testing.T) {
	for name, tt := range map[string]struct {
		artworks, screenshots []apiImage
		want                  string
	}{
		"clean key art beats everything": {
			artworks: []apiImage{image("logo", 3, 3840, 2160), image("plain", 1, 3840, 2160), image("clean", 2, 1920, 1080)},
			want:     "clean",
		},
		"artwork beats concept art beats logo art": {
			artworks: []apiImage{image("logo", 3, 1920, 1080), image("concept", 4, 1920, 1080)},
			want:     "concept",
		},
		"1600x800 promo art with a logo loses to smaller plain art": {
			artworks: []apiImage{image("promo", 1, 1600, 800), image("plain", 1, 1180, 700)},
			want:     "plain",
		},
		"1600x800 promo art is kept when nothing else exists": {
			artworks:    []apiImage{image("promo", 1, 1600, 800)},
			screenshots: []apiImage{image("shot", 0, 1920, 1080)},
			want:        "promo",
		},
		"16:9 beats a banner of the same type": {
			artworks: []apiImage{image("banner", 2, 3840, 1240), withAlpha(image("wide", 2, 1920, 1080))},
			want:     "wide",
		},
		"clean banner beats plain 16:9": {
			artworks: []apiImage{image("plain", 1, 1920, 1080), image("banner", 2, 1920, 620)},
			want:     "banner",
		},
		"opaque flag breaks a tie": {
			artworks: []apiImage{withAlpha(image("alpha", 2, 1920, 1080)), image("zopaque", 2, 1920, 1080)},
			want:     "zopaque",
		},
		"logos, squares, portraits and small images are skipped": {
			artworks: []apiImage{
				image("logosheet", 5, 1920, 1080), image("square", 1, 2000, 2000),
				image("portrait", 2, 1080, 1920), image("small", 2, 800, 450),
				image("panorama", 2, 4000, 1000),
			},
			screenshots: []apiImage{image("shot", 0, 1920, 1080)},
			want:        "shot",
		},
		"nothing suitable": {
			screenshots: []apiImage{image("retro", 0, 256, 224)},
		},
	} {
		t.Run(name, func(t *testing.T) {
			want := ""
			if tt.want != "" {
				want = artworkURLPrefix + tt.want + ".jpg"
			}
			reversed := slices.Clone(tt.artworks)
			slices.Reverse(reversed)

			for _, artworks := range [][]apiImage{tt.artworks, reversed} {
				if got := chooseArtwork(artworks, tt.screenshots); got != want {
					t.Errorf("chooseArtwork = %q, want %q", got, want)
				}
			}
		})
	}
}

func TestToGameMapsArtAndDeveloper(t *testing.T) {
	game := apiGame{
		Artworks: []apiImage{image("art", 2, 1920, 1080)},
		Companies: []involvedCompany{
			{ID: 3, Developer: true, Company: namedItem{Name: "Second Studio"}},
			{ID: 1, Company: namedItem{Name: "Publisher"}},
			{ID: 2, Developer: true, Company: namedItem{Name: "First Studio"}},
		},
	}.toGame()

	if game.ArtworkURL != artworkURLPrefix+"art.jpg" || game.Developer != "First Studio" {
		t.Errorf("game = %+v", game)
	}
}
