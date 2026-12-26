import { dayHeading } from "@/lib/format";
import type { LogStatus } from "@/lib/log";
import type { Log } from "@/lib/social";

export const STATUS_VERB: Record<LogStatus, string> = {
  played: "played it",
  playing: "is playing it",
  backlog: "added it to the backlog",
};

export function groupByDay(logs: Log[], now: Date): { day: string; logs: Log[] }[] {
  const groups: { day: string; logs: Log[] }[] = [];
  for (const log of logs) {
    const day = dayHeading(log.updatedAt, now);
    const last = groups.at(-1);
    if (last?.day === day) last.logs.push(log);
    else groups.push({ day, logs: [log] });
  }
  return groups;
}
