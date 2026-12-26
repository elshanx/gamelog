import type { Metadata } from "next";
import { truncate } from "@/lib/format";
import { isLogStatus, MAX_RATING, type LogStatus } from "@/lib/log";
import { firstParam, profilePath, withQuery } from "@/lib/params";
import type { LibraryQuery, LibrarySort, Profile } from "@/lib/social";
import { openGraph } from "@/lib/site";

export const PAGE_SIZE = 48;

const MAX_PAGE = 10_000;

export const SORT_NAMES: Record<LibrarySort, string> = {
  recent: "Recently logged",
  rating: "Rating",
  released: "Release date",
  title: "Title",
};

export type ProfileQuery = Partial<Record<"tab" | "sort" | "rating" | "page" | "cursor", string | string[]>>;

export type ProfileView = { tab: "diary"; cursor: string | undefined } | ({ tab: LogStatus } & LibraryQuery);

export function sortsFor(status: LogStatus): LibrarySort[] {
  const sorts = Object.keys(SORT_NAMES) as LibrarySort[];
  return status === "backlog" ? sorts.filter((sort) => sort !== "rating") : sorts;
}

function whole(value: string | undefined, max: number): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max ? number : null;
}

export function parseView(query: ProfileQuery): ProfileView {
  const tab = firstParam(query.tab);
  if (tab === "diary") return { tab, cursor: firstParam(query.cursor) };
  const status = isLogStatus(tab) ? tab : "played";
  const sort = sortsFor(status).find((key) => key === firstParam(query.sort)) ?? "recent";
  const rating = status === "backlog" ? null : whole(firstParam(query.rating), MAX_RATING);
  return { tab: status, sort, rating, page: whole(firstParam(query.page), MAX_PAGE) ?? 1 };
}

export function profileHref(username: string, view: ProfileView): string {
  const path = profilePath(username);
  if (view.tab === "diary") return withQuery(path, { tab: view.tab, cursor: view.cursor });
  const { tab, sort, rating, page } = view;
  return withQuery(path, {
    tab: tab === "played" ? undefined : tab,
    sort: sort === "recent" ? undefined : sort,
    rating: rating?.toString(),
    page: page > 1 ? String(page) : undefined,
  });
}

export function profileMetadata({ user, favourites }: Profile): Metadata {
  const name = `${user.displayName} (@${user.username})`;
  const title = `${name} on gamelog`;
  const description = truncate(user.bio, 160) || `The games ${user.displayName} has played, is playing and wants to play.`;
  const lead = favourites[0];
  const image = lead?.artworkUrl || lead?.coverUrl;
  return { title: name, description, openGraph: openGraph(title, description, image) };
}
