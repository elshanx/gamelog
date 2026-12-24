import type { GameSummary } from "@/lib/games";

export type Shelf = { title: string; games: GameSummary[] };

const SHELF_SIZE = 6;

export function firstShelves(own: GameSummary[], friends: GameSummary[], starters: GameSummary[]): Shelf[] {
  const seen = new Set<string>();
  const take = (title: string, games: GameSummary[]): Shelf => ({
    title,
    games: games.filter(({ slug }) => !seen.has(slug) && seen.add(slug)).slice(0, SHELF_SIZE),
  });
  const personal = [take("Waiting for you", own), take("Your friends have been playing", friends)].filter(({ games }) => games.length > 0);
  if (personal.length > 0) return personal;
  return [take("Good places to start", starters)].filter(({ games }) => games.length > 0);
}
