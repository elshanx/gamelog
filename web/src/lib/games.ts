import { cache } from "react";
import { api, ApiError } from "@/lib/api";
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
  try {
    return await api<Game>(`/v1/games/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});
