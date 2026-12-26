import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { GameCover } from "@/components/game-cover";
import { LoadError } from "@/components/load-error";
import { Section } from "@/components/section";
import type { User } from "@/lib/api";
import { formatRelease } from "@/lib/format";
import { loadGameList, type GameListItem } from "@/lib/games";
import type { LogStatus } from "@/lib/log";
import { gameHref } from "@/lib/params";
import { authHref } from "@/lib/return-path";
import { getStatuses } from "@/lib/social";
import { WantButton } from "./want-button";

async function loadStatuses(slugs: string[]): Promise<Partial<Record<string, LogStatus>>> {
  try {
    return await getStatuses(slugs);
  } catch (error) {
    unstable_rethrow(error);
    return {};
  }
}

function AnnouncedRow({ game, children }: { game: GameListItem; children: ReactNode }) {
  const { slug, name, coverUrl, releaseDate, releasePrecision } = game;
  return (
    <li className="flex items-center justify-between gap-3 border-b border-rule py-2">
      <Link href={gameHref(slug)} className="flex min-w-0 items-center gap-2.5">
        <GameCover name={name} coverUrl={coverUrl} sizes="2.25rem" className="w-9 shrink-0 rounded-sm!" />
        <span className="min-w-0">
          <span className="block truncate font-medium">{name}</span>
          <span className="block text-xs text-mute">{formatRelease(releaseDate, releasePrecision)}</span>
        </span>
      </Link>
      {children}
    </li>
  );
}

export async function Announced({ user }: { user: User | null }) {
  const games = await loadGameList("upcoming");
  const shown = games?.slice(0, user ? 6 : 10) ?? [];
  const statuses = user ? await loadStatuses(shown.map((game) => game.slug)) : null;
  return (
    <Section title="Announced" href="/games?list=announced">
      {games === null && <LoadError what="announced games" />}
      {games?.length === 0 && <p className="py-4 text-mute">No games to show yet.</p>}
      <ul className={user ? "" : "grid grid-cols-1 gap-x-8 md:grid-cols-2"}>
        {shown.map((game) => (
          <AnnouncedRow key={game.slug} game={game}>
            {statuses ? (
              <WantButton slug={game.slug} name={game.name} status={statuses[game.slug]} />
            ) : (
              <Link href={authHref("/login", "/")} aria-label={`Log in to want ${game.name}`} className={buttonVariants({ variant: "secondary" })}>
                Want
              </Link>
            )}
          </AnnouncedRow>
        ))}
      </ul>
    </Section>
  );
}
