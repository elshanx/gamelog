import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/section";
import { profilePath } from "@/lib/params";

export function FavouritesLink({ username, hasGames }: { username: string; hasGames: boolean }) {
  return (
    <Section title="Favourites">
      <div className="grid justify-items-start gap-2">
        <p className="text-mute">
          {hasGames
            ? "Pick up to four. They show at the top of your profile."
            : "Log a game first. Then you can pick four favourites for your profile."}
        </p>
        <Link href={hasGames ? `${profilePath(username)}#favourites` : "/games"} className={buttonVariants({ variant: "secondary" })}>
          {hasGames ? "Edit them on your profile" : "Find a game"}
        </Link>
      </div>
    </Section>
  );
}
