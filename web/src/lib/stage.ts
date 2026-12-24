import { dayHeading, relativeDay } from "@/lib/format";
import type { LogStatus } from "@/lib/log";
import { profilePath } from "@/lib/params";
import type { Log } from "@/lib/social";

export const LANES = ["friends", "playing", "backlog"] as const;

export type Lane = (typeof LANES)[number];

export type StageEntry = { log: Log; own: boolean; when: string; voice: Log | null };

export type StageLanes = Record<Lane, StageEntry[]>;

export const STATUS_VERB: Record<LogStatus, string> = {
  played: "played it",
  playing: "is playing it",
  backlog: "added it to the backlog",
};

export function parseLane(value: string | null | undefined): Lane {
  return LANES.find((lane) => lane === value) ?? "friends";
}

export function laneHref(lane: Lane, search: string): string {
  const params = new URLSearchParams(search);
  if (lane === "friends") params.delete("lane");
  else params.set("lane", lane);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function stepLane(lane: Lane, delta: number): Lane {
  return LANES[(LANES.indexOf(lane) + delta + LANES.length) % LANES.length];
}

export function stepIndex(index: number, delta: number, length: number): number {
  return Math.max(0, Math.min(length - 1, index + delta));
}

function logDate({ status, playedAt, updatedAt }: Log): string {
  return status === "played" && playedAt ? playedAt : updatedAt;
}

type EntryContext = { now: Date; own: boolean; friendLogs?: Log[] };

export function stageEntries(logs: Log[], { now, own, friendLogs = [] }: EntryContext): StageEntry[] {
  return logs.map((log) => ({
    log,
    own,
    when: relativeDay(logDate(log), now),
    voice: own && !log.review ? (friendLogs.find((other) => other.review && other.game.id === log.game.id) ?? null) : null,
  }));
}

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

export type SeeAllLinks = Partial<Record<Lane, string>>;

export function seeAllLinks(username: string, cursors: { playing: string | null; backlog: string | null }): SeeAllLinks {
  const shelf = profilePath(username);
  return {
    playing: cursors.playing ? `${shelf}#now-playing` : undefined,
    backlog: cursors.backlog ? `${shelf}#backlog` : undefined,
  };
}

export type StageKeyContext = { onDock: boolean; onBody: boolean; visible: boolean; blocked: boolean };

export type StageAction = "previous" | "next" | "previousLane" | "nextLane" | "open";

export function stageKeyAction(key: string, { onDock, onBody, visible, blocked }: StageKeyContext): StageAction | null {
  if (blocked || !visible) return null;
  if (key === "ArrowLeft") return "previous";
  if (key === "ArrowRight") return "next";
  if (key === "ArrowUp" && onDock) return "previousLane";
  if (key === "ArrowDown" && onDock) return "nextLane";
  if (key === "Enter" && onBody) return "open";
  return null;
}
