import { formatStars, starGlyphs } from "@/lib/log";

export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${formatStars(rating)} out of 5 stars`}>
      {starGlyphs(rating)}
    </span>
  );
}
