import { unstable_rethrow } from "next/navigation";
import { ApiError } from "@/lib/api";
import { searchGames, type GameSummary } from "@/lib/games";

export async function findGames(text: string): Promise<GameSummary[] | "unavailable" | "invalid"> {
  try {
    return await searchGames(text);
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.code === "upstream_unavailable") return "unavailable";
    if (error instanceof ApiError && error.code === "invalid_query") return "invalid";
    throw error;
  }
}
