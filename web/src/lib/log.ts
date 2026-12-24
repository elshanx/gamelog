import type { components } from "@/lib/api-types.gen";

export type LogStatus = components["schemas"]["LogStatus"];

const statuses = { played: true, playing: true, backlog: true } satisfies Record<LogStatus, true>;

export const LOG_STATUSES = Object.keys(statuses) as LogStatus[];

export const MAX_RATING = 10;

export const RATING_OPTIONS: { value: number; label: string }[] = Array.from(
  { length: MAX_RATING },
  (_, index) => ({ value: index + 1, label: formatHearts(index + 1) }),
);

export function isLogStatus(value: unknown): value is LogStatus {
  return LOG_STATUSES.some((status) => status === value);
}

export function formatHearts(rating: number): string {
  return String(Number((rating / 2).toFixed(1)));
}

export function heartFills(rating: number): number[] {
  const hearts = rating / 2;
  return [0, 1, 2, 3, 4].map((index) => Math.min(1, Math.max(0, hearts - index)));
}

export function isTopScore(rating: number): boolean {
  return Number(formatHearts(rating)) >= 4.5;
}

export function recentScores<T extends { rating: number | null }>(logs: T[], limit = 4) {
  return logs.filter((log): log is T & { rating: number } => log.rating !== null).slice(0, limit);
}

export function showsAverage(shownScores: number, ratingCount: number): boolean {
  return !(shownScores === 1 && ratingCount === 1);
}
