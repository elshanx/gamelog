import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { profilePath } from "@/lib/params";

export function FavouritesLink({ username, hasGames }: { username: string; hasGames: boolean }) {
  return (
    <section aria-label="Favourites" className="grid justify-items-start gap-2 border-t border-rule pt-4">
      <h2 className="text-[0.9375rem] font-bold">Favourites</h2>
      <p className="text-mute">
        {hasGames
          ? "Pick up to four. They show at the top of your profile."
          : "Log a game first. Then you can pick four favourites for your profile."}
      </p>
      <Link href={hasGames ? `${profilePath(username)}#favourites` : "/games"} className={buttonClass("secondary")}>
        {hasGames ? "Edit them on your profile" : "Find a game"}
      </Link>
    </section>
  );
}
