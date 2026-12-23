import { formatStars, isTopScore } from "@/lib/log";

const SIZES = {
  entry: "size-14 shrink-0 text-3xl",
  strip: "aspect-square w-full text-4xl",
};

export function ScoreBox({ rating, size }: { rating: number; size: keyof typeof SIZES }) {
  const value = formatStars(rating);
  return (
    <span
      role="img"
      aria-label={`${value} out of 5`}
      className={`condensed flex items-center justify-center border-2 border-ink tabular-nums ${SIZES[size]} ${
        isTopScore(rating) ? "bg-red text-white" : ""
      }`}
    >
      {value}
    </span>
  );
}
