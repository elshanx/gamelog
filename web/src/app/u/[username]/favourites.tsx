import { FavouriteCases } from "@/components/favourite-cases";
import { MAX_FAVOURITES, type FavouriteGame } from "@/lib/favourites";
import type { Profile } from "@/lib/social";
import { FavouritesEditor } from "./favourites-editor";

type FavouritesProps = { games: Profile["favourites"]; own: boolean; pickable: FavouriteGame[] };

export function Favourites({ games, own, pickable }: FavouritesProps) {
  if (games.length === 0 && pickable.length === 0) return null;
  const saved = games.map(({ slug, name, coverUrl }) => ({ slug, name, coverUrl }));
  return (
    <section id={own ? "favourites" : undefined} className="favourites" aria-labelledby="favourites-title">
      <FavouriteCases games={games} />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="favourites-title" className="display text-lg">
          {games.length === MAX_FAVOURITES ? "Four favourites" : "Favourites"}
        </h2>
        {own && <FavouritesEditor saved={saved} games={pickable} />}
      </div>
    </section>
  );
}
