const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate.slice(0, 10)));
}

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatRelease(date: string | null, precision: "day" | "month" | "quarter" | "year" | null): string {
  if (!date) return "TBA";
  if (!precision) return date.slice(0, 4);
  if (precision === "day") return formatDate(date);
  if (precision === "month") return monthFormat.format(new Date(date));
  const year = date.slice(0, 4);
  return precision === "year" ? year : `Q${Math.ceil(Number(date.slice(5, 7)) / 3)} ${year}`;
}

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

const DAY = 86_400_000;

const weekdayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });

function daysAgo(isoDate: string, now: Date): number {
  return Math.max(0, Math.floor(now.getTime() / DAY) - Math.floor(Date.parse(isoDate) / DAY));
}

export function relativeDay(isoDate: string, now: Date): string {
  const days = daysAgo(isoDate, now);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return `on ${formatDate(isoDate)}`;
}

export function dayHeading(isoDate: string, now: Date): string {
  const days = daysAgo(isoDate, now);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return weekdayFormat.format(new Date(isoDate));
  return formatDate(isoDate);
}

const graphemes = new Intl.Segmenter();

export function initials(name: string): string {
  const letters = name
    .split(/[\s_-]+/u)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter((letter) => letter !== undefined);
  if (letters.length) return letters.slice(0, 2).join("").toUpperCase();
  return graphemes.segment(name.trim()).containing(0)?.segment ?? "";
}

export function tidyBreaks(text: string): string {
  return text.trim().replace(/(?:\r?\n[^\S\r\n]*){3,}/g, "\n\n");
}

export function truncate(text: string, max: number): string {
  const chars = [...text];
  if (chars.length <= max) return text;
  const cut = chars.slice(0, max).join("");
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
}
