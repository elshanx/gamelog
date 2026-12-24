import Link from "next/link";
import { plural } from "@/lib/format";
import { profilePath } from "@/lib/params";
import { SHELF_SORTS, shelfGroups, toShelfGame, type ShelfSort } from "@/lib/shelf";
import type { Library } from "@/lib/social";
import { BacklogPile } from "./backlog-pile";
import { EmptyLedge } from "@/components/empty-ledge";
import { NowPlaying } from "./now-playing";
import { PlayedShelf } from "./played-shelf";
import { diaryHref } from "./profile-info";
import { ScrollToHash } from "./scroll-to-hash";
import { ShelfEmpty } from "./shelf-empty";
import { TabLinks } from "./tab-links";

type ShelfViewProps = { username: string; name: string; own: boolean; library: Library; sort: ShelfSort };

const SORT_NAMES: Record<ShelfSort, string> = { recent: "Recent", rating: "Rating", title: "Title" };

function PlayedSection({ username, library, sort }: Pick<ShelfViewProps, "username" | "library" | "sort">) {
  const { items, total } = library.played;
  const truncated = total > items.length;
  const base = profilePath(username);
  const tabs = SHELF_SORTS.map((key) => ({
    href: key === "recent" ? base : `${base}?sort=${key}`,
    label: SORT_NAMES[key],
    current: key === sort,
  }));
  return (
    <section id="played" aria-labelledby="played-title" className="shelf-section">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="played-title" className="display text-3xl sm:text-4xl">
          Played
        </h2>
        {items.length > 1 && <TabLinks label="Sort played games" tabs={tabs} />}
      </div>
      {items.length === 0 && (
        <>
          <EmptyLedge />
          <p className="mt-4 text-mute">Nothing finished yet.</p>
        </>
      )}
      {truncated && (
        <p className="mb-5 text-mute">
          Showing the newest {items.length} of {plural(total, "game")}.{" "}
          <Link href={diaryHref(username, "played")} className="link">
            See all in the diary
          </Link>
        </p>
      )}
      <PlayedShelf key={sort} groups={shelfGroups(items.map(toShelfGame), sort)} counted={!truncated} />
    </section>
  );
}

export function ShelfView({ username, name, own, library, sort }: ShelfViewProps) {
  const { played, playing, backlog } = library;
  if (played.total + playing.total + backlog.total === 0) return <ShelfEmpty name={name} own={own} />;
  return (
    <div className="shelf-grid gutter">
      <div className="min-w-0 space-y-12">
        {playing.total > 0 && <NowPlaying username={username} games={playing.items.map(toShelfGame)} total={playing.total} />}
        <PlayedSection username={username} library={library} sort={sort} />
      </div>
      <BacklogPile username={username} games={backlog.items.map(toShelfGame)} total={backlog.total} />
      <ScrollToHash />
    </div>
  );
}
