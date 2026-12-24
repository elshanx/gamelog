import { isLogStatus, MAX_RATING, type LogStatus } from "@/lib/log";

export type LogValues = { status: LogStatus | null; rating: number; review: string };

export type Draft = LogValues & { base: string | null };

export type SavedLog = {
  status: LogStatus;
  rating: number | null;
  review: string;
  createdAt: string;
  updatedAt: string;
} | null;

export function valuesFrom(log: SavedLog): LogValues {
  if (!log) return { status: null, rating: 0, review: "" };
  return { status: log.status, rating: log.rating ?? 0, review: log.review };
}

function sentRating({ status, rating }: LogValues): number {
  return status === "backlog" ? 0 : rating;
}

export function logFormData(values: LogValues): FormData {
  const data = new FormData();
  data.set("status", values.status ?? "");
  data.set("rating", String(sentRating(values) || ""));
  data.set("review", values.review);
  return data;
}

function identical(a: LogValues, b: LogValues): boolean {
  return a.status === b.status && a.rating === b.rating && a.review === b.review;
}

function sameOnceSaved(a: LogValues, b: LogValues): boolean {
  return a.status === b.status && sentRating(a) === sentRating(b) && a.review.trim() === b.review.trim();
}

function isDraft(value: unknown): value is Draft {
  if (typeof value !== "object" || value === null) return false;
  const { status, rating, review, base } = value as Record<string, unknown>;
  return (
    (status === null || isLogStatus(status)) &&
    typeof rating === "number" &&
    Number.isInteger(rating) &&
    rating >= 0 &&
    rating <= MAX_RATING &&
    typeof review === "string" &&
    (base === null || typeof base === "string")
  );
}

export function parseDraft(text: string | null): Draft | null {
  if (!text) return null;
  try {
    const value: unknown = JSON.parse(text);
    return isDraft(value) ? value : null;
  } catch {
    return null;
  }
}

export function readForm(draft: Draft | null, log: SavedLog) {
  const saved = valuesFrom(log);
  const base = log?.updatedAt ?? null;
  const settled = draft !== null && draft.base !== base && sameOnceSaved(draft, saved);
  const live = settled ? null : draft;
  const dirty = live !== null && !sameOnceSaved(live, saved);
  return { draft: live, values: live ?? saved, dirty, stale: dirty && live.base !== base };
}

export function editDraft(draft: Draft | null, log: SavedLog, changes: Partial<LogValues>): Draft | null {
  const saved = valuesFrom(log);
  const { status, rating, review } = { ...(draft ?? saved), ...changes };
  const next = { status, rating, review };
  if (identical(next, saved)) return null;
  return { ...next, base: draft ? draft.base : (log?.updatedAt ?? null) };
}

export function draftAfterSave(draft: Draft | null, sent: LogValues, base: string | null): Draft | null {
  if (!draft || identical(draft, sent)) return null;
  return { ...draft, base };
}
