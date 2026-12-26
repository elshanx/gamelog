import { FavouriteCovers } from "@/components/favourite-covers";
import type { FavouriteGame } from "@/lib/favourites";
import type { Profile } from "@/lib/social";
import { FavouritesEditor } from "./favourites-editor";

type FavouritesProps = { games: Profile["favourites"]; own: boolean; pickable: FavouriteGame[] };

export function Favourites({ games, own, pickable }: FavouritesProps) {
  const editable = own && (pickable.length > 0 || games.length > 0);
  if (games.length === 0 && !editable) return null;
  const saved = games.map(({ slug, name, coverUrl }) => ({ slug, name, coverUrl }));
  return (
    <section id={own ? "favourites" : undefined} aria-label="Favourites" className="scroll-mt-16 md:shrink-0">
      {games.length === 0 ? <p className="text-mute">No favourites yet.</p> : <FavouriteCovers games={games} />}
      {editable && (
        <div className="mt-2 flex md:justify-end">
          <FavouritesEditor saved={saved} games={pickable} />
        </div>
      )}
    </section>
  );
}
