import "server-only";
import { api, ApiError, type User } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";
import type { LogStatus } from "@/lib/log";
import { withQuery } from "@/lib/params";

export type PublicUser = components["schemas"]["PublicUser"];

export type Log = components["schemas"]["Log"];

export type LogPage = components["schemas"]["LogPage"];

export type Profile = components["schemas"]["Profile"];

export type GameStats = components["schemas"]["GameStats"];

export type LogInput = Required<components["schemas"]["LogInput"]>;

export type ProfileInput = Required<components["schemas"]["ProfileInput"]>;

const gamePath = (slug: string) => `/v1/games/${encodeURIComponent(slug)}`;

const userPath = (username: string) => `/v1/users/${encodeURIComponent(username)}`;

const toggleMethod = (on: boolean) => (on ? "PUT" : "DELETE");

export function getFeed(cursor?: string): Promise<LogPage> {
  return api(withQuery("/v1/feed", { cursor }));
}

export function getGameLogs(slug: string, cursor?: string): Promise<LogPage> {
  return api(withQuery(`${gamePath(slug)}/logs`, { cursor }));
}

export function getUserLogs(
  username: string,
  { status, cursor }: { status?: LogStatus; cursor?: string },
): Promise<LogPage> {
  return api(withQuery(`${userPath(username)}/logs`, { status, cursor }));
}

export async function getProfile(username: string): Promise<Profile | null> {
  try {
    return await api<Profile>(userPath(username));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function saveLog(slug: string, input: LogInput): Promise<Log> {
  return api(`${gamePath(slug)}/log`, { method: "PUT", body: JSON.stringify(input) });
}

export function removeLog(slug: string): Promise<void> {
  return api(`${gamePath(slug)}/log`, { method: "DELETE" });
}

export function setLike(logId: number, liked: boolean): Promise<void> {
  return api(`/v1/logs/${logId}/like`, { method: toggleMethod(liked) });
}

export function setFollow(username: string, following: boolean): Promise<void> {
  return api(`${userPath(username)}/follow`, { method: toggleMethod(following) });
}

export function updateProfile(input: ProfileInput): Promise<User> {
  return api("/v1/me", { method: "PATCH", body: JSON.stringify(input) });
}
