import Link from "next/link";
import { Case } from "@/components/case";
import { MAX_FAVOURITES, type FavouriteGame } from "@/lib/favourites";
import { gameHref } from "@/lib/params";
import type { Profile } from "@/lib/social";
import { FavouritesEditor } from "./favourites-editor";

type FavouritesProps = { games: Profile["favourites"]; own: boolean; pickable: FavouriteGame[] };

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

function FavouriteCases({ games }: { games: Profile["favourites"] }) {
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

export function Favourites({ games, own, pickable }: FavouritesProps) {
  if (games.length === 0 && pickable.length === 0) return null;
  const saved = games.map(({ slug, name, coverUrl }) => ({ slug, name, coverUrl }));
  return (
    <section className="favourites" aria-labelledby="favourites-title">
      {games.length > 0 ? <FavouriteCases games={games} /> : <EmptySlots />}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="favourites-title" className="display text-lg">
          {games.length === MAX_FAVOURITES ? "Four favourites" : "Favourites"}
        </h2>
        {own && <FavouritesEditor saved={saved} games={pickable} />}
      </div>
    </section>
  );
}
