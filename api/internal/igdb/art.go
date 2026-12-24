package igdb

import (
	"cmp"
	"slices"
)

const (
	artworkURLPrefix = "https://images.igdb.com/igdb/image/upload/t_1080p/"

	minArtWidth  = 1000
	minArtHeight = 500
	minAspect    = 1.25
	bannerAspect = 2.4
	maxAspect    = 3.2
	displayArea  = 1920 * 1080

	promoWidth  = 1600
	promoHeight = 800
)

const (
	untypedArt     = 0
	plainArtwork   = 1
	keyArtNoLogo   = 2
	keyArtWithLogo = 3
	conceptArt     = 4
)

var artworkRank = map[int]int{
	keyArtNoLogo:   0,
	plainArtwork:   1,
	untypedArt:     1,
	conceptArt:     2,
	keyArtWithLogo: 3,
}

type apiImage struct {
	ImageID      string `json:"image_id"`
	Width        int    `json:"width"`
	Height       int    `json:"height"`
	AlphaChannel bool   `json:"alpha_channel"`
	ArtworkType  int    `json:"artwork_type"`
}

func (i apiImage) aspect() float64 {
	return float64(i.Width) / float64(max(i.Height, 1))
}

func (i apiImage) rank() int {
	if i.ArtworkType != keyArtNoLogo && i.Width == promoWidth && i.Height == promoHeight {
		return artworkRank[keyArtWithLogo]
	}
	return artworkRank[i.ArtworkType]
}

func (i apiImage) suitable() bool {
	_, pictorial := artworkRank[i.ArtworkType]
	return pictorial && i.ImageID != "" &&
		i.Width >= minArtWidth && i.Height >= minArtHeight &&
		i.aspect() >= minAspect && i.aspect() <= maxAspect
}

func chooseArtwork(artworks, screenshots []apiImage) string {
	for _, images := range [][]apiImage{artworks, screenshots} {
		candidates := slices.DeleteFunc(slices.Clone(images), func(i apiImage) bool { return !i.suitable() })
		if len(candidates) > 0 {
			return artworkURLPrefix + slices.MinFunc(candidates, preferArt).ImageID + ".jpg"
		}
	}
	return ""
}

func preferArt(a, b apiImage) int {
	return cmp.Or(
		cmp.Compare(a.rank(), b.rank()),
		compareBool(a.aspect() > bannerAspect, b.aspect() > bannerAspect),
		compareBool(a.AlphaChannel, b.AlphaChannel),
		cmp.Compare(min(b.Width*b.Height, displayArea), min(a.Width*a.Height, displayArea)),
		cmp.Compare(a.ImageID, b.ImageID),
	)
}

func compareBool(a, b bool) int {
	switch {
	case a == b:
		return 0
	case a:
		return 1
	default:
		return -1
	}
}
