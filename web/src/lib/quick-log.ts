import { isLogStatus, MAX_RATING, type LogStatus } from "@/lib/log";
import type { Log, LogInput } from "@/lib/social";

export type QuickLogChange = { status?: LogStatus; rating?: number };

export type QuickLog = { status: LogStatus; rating: number | null; hasReview: boolean };

export type QuickLogResult = { log: QuickLog | null; error: string | null; saved: boolean };

export function assertQuickChange(value: unknown): QuickLogChange {
  const { status, rating } = (value ?? {}) as Record<string, unknown>;
  const statusValid = status === undefined || isLogStatus(status);
  const ratingValid =
    rating === undefined || (Number.isInteger(rating) && (rating as number) >= 1 && (rating as number) <= MAX_RATING);
  if (!statusValid || !ratingValid) throw new Error("Invalid quick log change");
  return { status, rating } as QuickLogChange;
}

export function mergeQuickLog(current: Log | null, { status, rating }: QuickLogChange): LogInput {
  return {
    status: status ?? current?.status ?? "played",
    rating: rating ?? current?.rating ?? null,
    review: current?.review ?? "",
  };
}

export function toQuickLog(log: Log | null): QuickLog | null {
  return log && { status: log.status, rating: log.rating, hasReview: log.review !== "" };
}
