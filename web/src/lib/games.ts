import { cache } from "react";
import { api, ApiError } from "@/lib/api";
import type { GameStats, Log } from "@/lib/social";

export type GameSummary = {
  id: number;
  slug: string;
  name: string;
  coverUrl: string;
  releaseYear: number | null;
};

export type Game = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  coverUrl: string;
  releaseDate: string | null;
  genres: string[];
  platforms: string[];
  stats: GameStats;
  viewerLog: Log | null;
};

export async function searchGames(query: string): Promise<GameSummary[]> {
  const { games } = await api<{ games: GameSummary[] }>(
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
