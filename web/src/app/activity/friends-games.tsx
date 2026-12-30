import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { GameCover } from "@/components/game-cover";
import { Hearts } from "@/components/hearts";
import { getCurrentUser } from "@/lib/api";
import { gameHref } from "@/lib/params";
import { loadFeedGames, type FeedGame } from "@/lib/social";
import { COLUMN_HEADING } from "./heading";

function FriendsGame({ game, playerCount, averageRating, players, eager }: FeedGame & { eager: boolean }) {
  return (
    <li className="w-56 shrink-0 snap-start lg:w-auto">
      <Link href={gameHref(game.slug)} className="group flex gap-3 rounded-md py-2 hover:bg-accent">
        <GameCover name={game.name} coverUrl={game.coverUrl} sizes="4rem" eager={eager} className="w-16 shrink-0 transition-transform duration-200 ease-snap group-hover:scale-105" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{game.name}</span>
          {averageRating !== null && <Hearts rating={Math.round(averageRating)} size="s" />}
          <span className="mt-1 flex items-center gap-2 text-xs text-mute">
            <span className="flex -space-x-1">
              {players.map((player) => (
                <Avatar key={player.id} name={player.displayName} src={player.avatarUrl} size="s" className="ring-2 [--ring:var(--deep)]" />
              ))}
            </span>
            {playerCount} friends
          </span>
        </span>
      </Link>
    </li>
  );
}

export async function FriendsGames() {
  if (!(await getCurrentUser())) return null;
  const games = await loadFeedGames();
  if (games.length === 0) return null;
  return (
    <section aria-label="Popular with friends" className="min-w-0">
      <h2 className={`mb-2 ${COLUMN_HEADING}`}>Popular with friends</h2>
      <ul className="flex snap-x gap-3 overflow-x-auto p-1 lg:flex-col lg:gap-0 lg:overflow-visible">
        {games.map((item, index) => (
          <FriendsGame key={item.game.id} eager={index < 4} {...item} />
        ))}
      </ul>
    </section>
  );
}
