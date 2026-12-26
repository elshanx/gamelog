import type { GameSummary } from "@/lib/games";

export const MAX_FAVOURITES = 4;

export type FavouriteGame = Pick<GameSummary, "slug" | "name" | "coverUrl">;

export function toggleFavourite(picks: FavouriteGame[], game: FavouriteGame): FavouriteGame[] {
  if (picks.some(({ slug }) => slug === game.slug)) return picks.filter(({ slug }) => slug !== game.slug);
  return picks.length < MAX_FAVOURITES ? [...picks, game] : picks;
}

export function moveFavourite(picks: FavouriteGame[], index: number, delta: number): FavouriteGame[] {
  const target = index + delta;
  if (!picks[index] || !picks[target]) return picks;
  const next = [...picks];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
