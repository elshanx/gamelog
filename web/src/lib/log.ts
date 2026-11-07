export const LOG_STATUSES = ["played", "playing", "backlog"] as const;

export type LogStatus = (typeof LOG_STATUSES)[number];

export const MAX_RATING = 10;

export const RATING_OPTIONS: { value: number; label: string }[] = Array.from(
  { length: MAX_RATING },
  (_, index) => ({ value: index + 1, label: formatStars(index + 1) }),
);

export function isLogStatus(value: unknown): value is LogStatus {
  return LOG_STATUSES.some((status) => status === value);
}

export function formatStars(rating: number): string {
  return String(Number((rating / 2).toFixed(1)));
}

export function starGlyphs(rating: number): string {
  const halves = Math.min(MAX_RATING, Math.max(0, Math.round(rating)));
  const full = Math.floor(halves / 2);
  const half = halves % 2;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(MAX_RATING / 2 - full - half);
}
