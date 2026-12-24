import Link from "next/link";
import { Case } from "@/components/case";
import { gameHref } from "@/lib/params";
import type { Profile } from "@/lib/social";

const SLOTS = ["first", "second", "third", "fourth"];

function EmptySlots() {
  return (
    <ul aria-hidden="true">
      {SLOTS.map((slot) => (
        <li key={slot} className="fav-slot" />
      ))}
    </ul>
  );
}

export function FavouriteCases({ games }: { games: Profile["favourites"] }) {
  if (games.length === 0) return <EmptySlots />;
  return (
    <ul>
      {games.map((game) => (
        <li key={game.slug}>
          <Link href={gameHref(game.slug)} className="fav" aria-label={game.name} title={game.name}>
            <Case game={game} sizes="(max-width: 47.5rem) 45vw, 11rem" eager />
          </Link>
        </li>
      ))}
    </ul>
  );
}
