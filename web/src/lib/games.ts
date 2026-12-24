import { cache } from "react";
import { api, orNull } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";

export type GameSummary = components["schemas"]["GameSummary"];

export type Game = components["schemas"]["Game"];

export async function searchGames(query: string): Promise<GameSummary[]> {
  const { games } = await api<components["schemas"]["GameSearchResult"]>(
    `/v1/games/search?q=${encodeURIComponent(query)}`,
  );
  return games;
}

export const getGame = cache(async (slug: string): Promise<Game | null> => {
  if (slug === "search") return null;
  return orNull(api<Game>(`/v1/games/${encodeURIComponent(slug)}`));
});
