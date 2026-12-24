import { plural, truncate } from "@/lib/format";
import type { BackdropGame } from "@/lib/backdrop-image";
import type { GameSummary } from "@/lib/games";
import type { Library } from "@/lib/social";
import { formatHearts } from "@/lib/log";
import type { Log } from "@/lib/social";

export const SHELF_SORTS = ["recent", "rating", "title"] as const;

export type ShelfSort = (typeof SHELF_SORTS)[number];

export type ShelfGame = Pick<GameSummary, "slug" | "name" | "coverUrl" | "artworkUrl" | "theme"> & {
  rating: number | null;
  date: string;
  review: string;
};

export type ShelfGroup = { label: string; games: ShelfGame[] };

const EXCERPT_LENGTH = 240;

export function parseSort(value: string | undefined): ShelfSort {
  return SHELF_SORTS.find((sort) => sort === value) ?? "recent";
}

export function toShelfGame({ game, rating, review, playedAt, updatedAt }: Log): ShelfGame {
  const { slug, name, coverUrl, artworkUrl, theme } = game;
  return { slug, name, coverUrl, artworkUrl, theme, rating, date: playedAt ?? updatedAt, review: truncate(review, EXCERPT_LENGTH) };
}

export function sortGames(games: ShelfGame[], sort: ShelfSort): ShelfGame[] {
  if (sort === "title") return games.toSorted((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  if (sort === "rating") return games.toSorted((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  return games;
}

function groupLabel({ date, rating }: ShelfGame, sort: ShelfSort): string {
  if (sort === "recent") return String(new Date(date).getUTCFullYear());
  if (sort === "title") return "A to Z";
  if (rating === null) return "Not rated";
  const hearts = Number(formatHearts(rating));
  return plural(hearts, "heart");
}

export function shelfGroups(games: ShelfGame[], sort: ShelfSort): ShelfGroup[] {
  const groups: ShelfGroup[] = [];
  for (const game of sortGames(games, sort)) {
    const label = groupLabel(game, sort);
    const last = groups.at(-1);
    if (last?.label === label) last.games.push(game);
    else groups.push({ label, games: [game] });
  }
  return groups;
}

export function leadGame(favourites: BackdropGame[], library: Library | null): BackdropGame | undefined {
  return favourites[0] ?? library?.playing.items[0]?.game ?? library?.played.items[0]?.game;
}
