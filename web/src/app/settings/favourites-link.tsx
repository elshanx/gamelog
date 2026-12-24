import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { profilePath } from "@/lib/params";

export function FavouritesLink({ username, hasGames }: { username: string; hasGames: boolean }) {
  return (
    <section aria-label="Favourites" className="form-panel">
      <h2 className="display text-xl">Favourites</h2>
      <p className="text-mute">
        {hasGames
          ? "Your first favourite sets the artwork and colours of your page."
          : "Log a game first. Then you can pick four favourites, and the first one sets your page’s artwork and colours."}
      </p>
      <Link href={hasGames ? `${profilePath(username)}#favourites` : "/games"} className={buttonClass("secondary")}>
        {hasGames ? "Edit them on your shelf" : "Find a game"}
      </Link>
    </section>
  );
}
