import Link from "next/link";
import type { ElementType, ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { GameCover } from "@/components/game-cover";
import { Hearts } from "@/components/hearts";
import { QuickLog } from "@/components/quick-log";
import { ScrollRail } from "@/components/scroll-rail";
import { ScrollRow } from "@/components/scroll-row";
import { formatRelease } from "@/lib/format";
import type { GameListItem, GameSummary } from "@/lib/games";
import { gameHref } from "@/lib/params";
import { authHref } from "@/lib/return-path";

export type TileViewer = { signedIn: boolean; returnTo: string; own?: boolean };

type TileGame = (GameSummary | GameListItem) & { rating?: number | null };

const RAIL = "-m-1 flex gap-3 overflow-x-auto p-1 [&_a]:scroll-mx-1 [&_button]:scroll-mx-1 *:w-27 *:shrink-0";

const LAYOUTS = {
  row: `${RAIL} md:grid md:grid-cols-6 md:*:w-auto md:max-lg:*:nth-[n+7]:hidden lg:grid-cols-8`,
  rail: `${RAIL} snap-x scroll-px-1 *:snap-start lg:*:w-32`,
  grid: "grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8",
};

const SIZES = "(max-width: 40rem) 33vw, 9rem";

function releaseLabel(game: TileGame): string {
  if ("releasePrecision" in game) return formatRelease(game.releaseDate, game.releasePrecision);
  return game.releaseYear === null ? "" : String(game.releaseYear);
}

function GameTile({ game, date, viewer, eager }: { game: TileGame; date: string; viewer: TileViewer; eager: boolean }) {
  const { slug, name, coverUrl, rating } = game;
  return (
    <li className="group relative min-w-0">
      <Link href={gameHref(slug)} title={name} className="block rounded-cover">
        <GameCover name={name} coverUrl={coverUrl} sizes={SIZES} className="block w-full" eager={eager} />
        <span className="mt-1.5 block truncate text-[0.8125rem] font-medium">{name}</span>
        {date && <span className="block text-xs text-mute">{date}</span>}
        {rating && (
          <span className="block">
            <Hearts rating={rating} size="s" />
          </span>
        )}
      </Link>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[3/4] items-end justify-end pointer-fine:p-1.5">
        {viewer.signedIn ? (
          <QuickLog slug={slug} name={name} returnTo={viewer.returnTo} variant={viewer.own ? "cover" : "add"} />
        ) : (
          <Link href={authHref("/login", viewer.returnTo)} aria-label={`Log in to log ${name}`} className={buttonVariants({ variant: "tile", size: "tile" })}>
            +
          </Link>
        )}
      </div>
    </li>
  );
}

type GameTilesProps = { games: TileGame[]; layout: keyof typeof LAYOUTS; viewer: TileViewer; showDate?: boolean; lazy?: boolean };

export function GameTiles({ games, layout, viewer, showDate, lazy }: GameTilesProps) {
  const List = { grid: "ul", row: ScrollRow, rail: ScrollRail }[layout] as ElementType<{ className: string; children: ReactNode }>;
  return (
    <List className={LAYOUTS[layout]}>
      {games.map((game, index) => (
        <GameTile key={game.slug} game={game} date={showDate ? releaseLabel(game) : ""} viewer={viewer} eager={!lazy && index < 8} />
      ))}
    </List>
  );
}
