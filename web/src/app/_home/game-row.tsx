import { GameTiles } from "@/components/game-tiles";
import { LoadError } from "@/components/load-error";
import { Section } from "@/components/section";
import { getCurrentUser } from "@/lib/api";
import { loadGameList, type GameListName } from "@/lib/games";

type GameRowProps = { list: GameListName; title: string; href: string; showDate?: boolean };

export async function GameRow({ list, title, href, showDate }: GameRowProps) {
  const [games, user] = await Promise.all([loadGameList(list), getCurrentUser()]);
  return (
    <Section title={title} href={href}>
      {games === null && <LoadError what="these games" />}
      {games?.length === 0 && <p className="py-4 text-mute">No games to show yet.</p>}
      {games && games.length > 0 && (
        <GameTiles games={games.slice(0, 8)} layout="row" viewer={{ signedIn: user !== null, returnTo: "/" }} showDate={showDate} />
      )}
    </Section>
  );
}
