import Link from "next/link";
import { FavouriteCovers } from "@/components/favourite-covers";
import { buttonVariants } from "@/components/ui/button";
import { profilePath } from "@/lib/params";
import type { Profile } from "@/lib/social";
import { SettingsRow } from "./settings-row";

type FavouritesLinkProps = { username: string; hasGames: boolean; games: Profile["favourites"] };

export function FavouritesLink({ username, hasGames, games }: FavouritesLinkProps) {
  return (
    <SettingsRow title="Favourites" hint="Up to four games at the top of your profile.">
      <div className="grid justify-items-start gap-3">
        {games.length > 0 && <FavouriteCovers games={games} />}
        {!hasGames && <p className="text-mute">Log a game first. Then you can pick your favourites.</p>}
        <Link href={hasGames ? `${profilePath(username)}#favourites` : "/games"} className={buttonVariants({ variant: "secondary" })}>
          {hasGames ? "Edit on your profile" : "Find a game"}
        </Link>
      </div>
    </SettingsRow>
  );
}
