import "server-only";
import { unstable_rethrow } from "next/navigation";
import { getCurrentUser } from "@/lib/api";
import { getGame, type GameSummary } from "@/lib/games";
import { getLibrary, getSpotlight } from "@/lib/social";
import { firstShelves, type Shelf } from "./shelves";

const STARTERS = ["hollow-knight", "outer-wilds", "disco-elysium", "celeste", "hades--1", "portal-2"];

async function starterGame(slug: string): Promise<GameSummary | null> {
  try {
    const game = await getGame(slug);
    if (!game) return null;
    const { id, name, coverUrl, artworkUrl, theme, releaseDate } = game;
    return { id, slug, name, coverUrl, artworkUrl, theme, releaseYear: Number(releaseDate?.slice(0, 4)) || null };
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

async function starterGames(): Promise<GameSummary[]> {
  const games = await Promise.all(STARTERS.map(starterGame));
  return games.filter((game) => game !== null);
}

export async function loadShelves(): Promise<Shelf[]> {
  const user = await getCurrentUser();
  if (!user) return firstShelves([], [], await starterGames());

  const [library, spotlight] = await Promise.all([getLibrary(user.username), getSpotlight()]);
  const own = library ? [...library.playing.items, ...library.backlog.items].map(({ game }) => game) : [];
  const friends = spotlight.items.map(({ game }) => game);
  const needsStarters = own.length === 0 && friends.length === 0;
  return firstShelves(own, friends, needsStarters ? await starterGames() : []);
}
