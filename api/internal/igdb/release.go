package igdb

const (
	PrecisionDay     = "day"
	PrecisionMonth   = "month"
	PrecisionQuarter = "quarter"
	PrecisionYear    = "year"
)

var precisions = [...]string{PrecisionDay, PrecisionMonth, PrecisionQuarter, PrecisionYear}

var dateFormatCoarseness = map[int]int{0: 0, 1: 1, 2: 3, 3: 2, 4: 2, 5: 2, 6: 2}

type apiReleaseDate struct {
	Date   *int64 `json:"date"`
	Format *int   `json:"date_format"`
}

func releasePrecision(first int64, dates []apiReleaseDate) string {
	finest := len(precisions) - 1
	for _, d := range dates {
		if d.Date == nil || *d.Date != first || d.Format == nil {
			continue
		}
		if coarseness, known := dateFormatCoarseness[*d.Format]; known {
			finest = min(finest, coarseness)
		}
	}
	return precisions[finest]
}
