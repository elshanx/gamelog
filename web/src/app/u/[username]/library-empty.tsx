import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { LogStatus } from "@/lib/log";
import type { LibraryQuery } from "@/lib/social";
import { profileHref } from "./profile-info";

type LibraryEmptyProps = {
  username: string;
  view: { tab: LogStatus } & LibraryQuery;
  own: boolean;
  total: number;
};

const EMPTY: Record<LogStatus, { message: string; hint: string }> = {
  played: { message: "Nothing finished yet.", hint: "Find a game and mark it as played." },
  playing: { message: "Nothing in play.", hint: "Find a game and mark it as playing." },
  backlog: { message: "Nothing in the backlog.", hint: "Find a game you want to play." },
};

export function LibraryEmpty({ username, view, own, total }: LibraryEmptyProps) {
  if (total > 0 || view.rating !== null) {
    const message = total > 0 ? "There are no games on this page." : "No games with this rating.";
    return (
      <p className="py-6 text-mute">
        {message}{" "}
        <Link href={profileHref(username, { ...view, rating: null, page: 1 })} className="link">
          Show all
        </Link>
      </p>
    );
  }
  const { message, hint } = EMPTY[view.tab];
  return (
    <div className="py-6">
      <p className="text-mute">
        {message} {own && hint}
      </p>
      {own && (
        <Link href="/games" className={buttonVariants({ className: "mt-3" })}>
          Find a game
        </Link>
      )}
    </div>
  );
}
