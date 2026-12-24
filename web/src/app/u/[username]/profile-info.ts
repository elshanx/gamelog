import type { Metadata } from "next";
import { truncate } from "@/lib/format";
import { isLogStatus, type LogStatus } from "@/lib/log";
import { firstParam, profilePath, withQuery } from "@/lib/params";
import { parseSort, type ShelfSort } from "@/lib/shelf";
import type { Profile } from "@/lib/social";

export type ProfileQuery = Partial<Record<"view" | "sort" | "status" | "cursor", string | string[]>>;

export type ProfileView =
  | { view: "shelf"; sort: ShelfSort }
  | { view: "diary"; status: LogStatus | undefined; cursor: string | undefined };

export function diaryHref(username: string, status?: LogStatus, cursor?: string): string {
  return `${withQuery(profilePath(username), { view: "diary", status, cursor })}#diary`;
}

export function parseView(query: ProfileQuery): ProfileView {
  const status = firstParam(query.status);
  const cursor = firstParam(query.cursor);
  if (firstParam(query.view) !== "diary" && !status && !cursor) return { view: "shelf", sort: parseSort(firstParam(query.sort)) };
  return { view: "diary", status: isLogStatus(status) ? status : undefined, cursor };
}

export function profileMetadata({ user, favourites }: Profile): Metadata {
  const name = `${user.displayName} (@${user.username})`;
  const title = `${name} on gamelog`;
  const description = truncate(user.bio, 160) || `The games ${user.displayName} has played, is playing and wants to play.`;
  const lead = favourites[0];
  const image = lead?.artworkUrl || lead?.coverUrl;
  return { title: name, description, openGraph: { title, description, images: image ? [image] : [] } };
}
