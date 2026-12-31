import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { api, ApiError, orNull, type User } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";
import type { LogStatus } from "@/lib/log";
import { withQuery } from "@/lib/params";

export type PublicUser = components["schemas"]["PublicUser"];

export type Log = components["schemas"]["Log"];

export type LogPage = components["schemas"]["LogPage"];

export type Profile = components["schemas"]["Profile"];

export type FeedGame = components["schemas"]["FeedGame"];

export type GameStats = components["schemas"]["GameStats"];

export type GamePage = components["schemas"]["GamePage"];

type LogStatuses = components["schemas"]["LogStatuses"]["statuses"];

export type LibraryPage = components["schemas"]["LibraryShelf"];

export type LibrarySort = "recent" | "rating" | "released" | "title";

export type LibraryQuery = { sort: LibrarySort; rating: number | null; page: number };

export type LogInput = Required<components["schemas"]["LogInput"]>;

export type ProfileInput = Required<components["schemas"]["ProfileInput"]>;

const gamePath = (slug: string) => `/v1/games/${encodeURIComponent(slug)}`;

const userPath = (username: string) => `/v1/users/${encodeURIComponent(username)}`;

const toggleMethod = (on: boolean) => (on ? "PUT" : "DELETE");

async function getLogPage(path: string, params: { status?: LogStatus; cursor?: string; following?: string; scope?: string }): Promise<LogPage> {
  try {
    return await api(withQuery(path, params));
  } catch (error) {
    if (params.cursor && error instanceof ApiError && error.code === "invalid_cursor") {
      return api(withQuery(path, { ...params, cursor: undefined }));
    }
    throw error;
  }
}

async function ignoreMissing(request: Promise<void>): Promise<void> {
  try {
    await request;
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}

export type FeedScope = "everyone" | "friends";

export function getFeed(scope: FeedScope, cursor?: string): Promise<LogPage> {
  return getLogPage("/v1/feed", { scope: scope === "everyone" ? scope : undefined, cursor });
}

export async function loadFeed(scope: FeedScope, cursor?: string): Promise<LogPage | null> {
  try {
    return await getFeed(scope, cursor);
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function loadFeedGames(): Promise<FeedGame[]> {
  try {
    return (await api<components["schemas"]["FeedGames"]>("/v1/feed/games")).items;
  } catch (error) {
    unstable_rethrow(error);
    return [];
  }
}

export function getGameLogs(slug: string, { cursor, following }: { cursor?: string; following?: boolean }): Promise<LogPage> {
  return getLogPage(`${gamePath(slug)}/logs`, { cursor, following: following ? "true" : undefined });
}

export function getLibraryPage(username: string, status: LogStatus, { sort, rating, page }: LibraryQuery): Promise<LibraryPage | null> {
  const params = { sort: sort === "recent" ? undefined : sort, rating: rating?.toString(), page: page > 1 ? String(page) : undefined };
  return orNull(api<LibraryPage>(withQuery(`${userPath(username)}/library/${status}`, params)));
}

export function getUserLogs(
  username: string,
  { status, cursor }: { status?: LogStatus; cursor?: string },
): Promise<LogPage> {
  return getLogPage(`${userPath(username)}/logs`, { status, cursor });
}

export const getProfile = cache((username: string): Promise<Profile | null> => orNull(api<Profile>(userPath(username))));

export function getMyGames(query = "", page = 1): Promise<GamePage> {
  return api(withQuery("/v1/me/games", { q: query, page: page > 1 ? String(page) : undefined }));
}

export async function getStatuses(slugs: string[]): Promise<LogStatuses> {
  if (slugs.length === 0) return {};
  const query = new URLSearchParams(slugs.map((slug) => ["slug", slug]));
  return (await api<components["schemas"]["LogStatuses"]>(`/v1/me/statuses?${query}`)).statuses;
}

export function saveLog(slug: string, input: LogInput): Promise<Log> {
  return api(`${gamePath(slug)}/log`, { method: "PUT", body: JSON.stringify(input) });
}

export function removeLog(slug: string): Promise<void> {
  return ignoreMissing(api(`${gamePath(slug)}/log`, { method: "DELETE" }));
}

export function setLike(logId: number, liked: boolean): Promise<void> {
  return ignoreMissing(api(`/v1/logs/${logId}/like`, { method: toggleMethod(liked) }));
}

export function setFollow(username: string, following: boolean): Promise<void> {
  return api(`${userPath(username)}/follow`, { method: toggleMethod(following) });
}

export function saveFavourites(slugs: string[]): Promise<void> {
  return api("/v1/me/favourites", { method: "PUT", body: JSON.stringify({ slugs }) });
}

export function updateProfile(input: ProfileInput): Promise<User> {
  return api("/v1/me", { method: "PATCH", body: JSON.stringify(input) });
}
