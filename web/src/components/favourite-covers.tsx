import Link from "next/link";
import { GameCover } from "@/components/game-cover";
import { gameHref } from "@/lib/params";
import type { Profile } from "@/lib/social";

export function FavouriteCovers({ games }: { games: Profile["favourites"] }) {
  return (
    <ul className="grid grid-cols-4 gap-2 md:flex">
      {games.map(({ slug, name, coverUrl }) => (
        <li key={slug} className="min-w-0 md:w-20">
          <Link href={gameHref(slug)} aria-label={name} title={name} className="block rounded-cover">
            <GameCover name={name} coverUrl={coverUrl} sizes="6rem" className="block w-full" eager />
          </Link>
        </li>
      ))}
    </ul>
  );
}
