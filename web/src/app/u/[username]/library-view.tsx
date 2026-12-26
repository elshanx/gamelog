import { notFound } from "next/navigation";
import { GameTiles } from "@/components/game-tiles";
import type { LogStatus } from "@/lib/log";
import { getLibraryPage, type LibraryQuery } from "@/lib/social";
import { LibraryEmpty } from "./library-empty";
import { LibraryFilters } from "./library-filters";
import { LibraryPager } from "./library-pager";
import { profileHref } from "./profile-info";

type LibraryViewProps = {
  username: string;
  view: { tab: LogStatus } & LibraryQuery;
  own: boolean;
  signedIn: boolean;
};

export async function LibraryView({ username, view, own, signedIn }: LibraryViewProps) {
  const library = await getLibraryPage(username, view.tab, view);
  if (!library) notFound();
  const { items, total } = library;
  const filtered = view.rating !== null;
  const games = items.map(({ game, rating }) => ({ ...game, rating }));
  return (
    <section aria-label={view.tab} className="pt-3">
      {(total > 0 || filtered) && <LibraryFilters username={username} view={view} total={total} />}
      {items.length === 0 ? (
        <LibraryEmpty username={username} view={view} own={own} total={total} />
      ) : (
        <GameTiles games={games} layout="grid" viewer={{ signedIn, own, returnTo: profileHref(username, view) }} />
      )}
      <LibraryPager username={username} view={view} total={total} />
    </section>
  );
}
