import { searchGames } from "@/lib/games";
import { gameQuery } from "@/lib/suggestions";

const MAX_SUGGESTIONS = 6;

export async function GET(request: Request) {
  const query = gameQuery(new URL(request.url).searchParams.get("q") ?? "");
  if (!query) return Response.json({ games: [] });
  try {
    const games = await searchGames(query);
    return Response.json({ games: games.slice(0, MAX_SUGGESTIONS) });
  } catch {
    return Response.json({ games: [] }, { status: 502 });
  }
}
