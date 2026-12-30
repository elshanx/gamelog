import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { api, orNull } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";

export type GameSummary = components["schemas"]["GameSummary"];

export type Game = components["schemas"]["Game"];

export type GameListItem = components["schemas"]["GameListItem"];

export type GameListName = "popular" | "new" | "upcoming" | "all";

export const MAX_CATALOG_PAGE = 40;
export const LIST_PAGE_SIZE = 48;

export async function loadGameList(list: GameListName, page = 1): Promise<GameListItem[] | null> {
  const query = page > 1 ? `?page=${page}` : "";
  try {
    return (await api<components["schemas"]["GameList"]>(`/v1/game-lists/${list}${query}`)).games;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function loadSimilarGames(slug: string): Promise<GameListItem[]> {
  try {
    return (await api<components["schemas"]["GameList"]>(`/v1/games/${encodeURIComponent(slug)}/similar`)).games;
  } catch (error) {
    unstable_rethrow(error);
    return [];
  }
}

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
