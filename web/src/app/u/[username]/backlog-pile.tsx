import Link from "next/link";
import type { CSSProperties } from "react";
import { Case } from "@/components/case";
import { plural } from "@/lib/format";
import { gameHref } from "@/lib/params";
import type { ShelfGame } from "@/lib/shelf";
import { pileTilt } from "@/lib/spine-tone";
import { diaryHref } from "./profile-info";

type BacklogPileProps = { username: string; games: ShelfGame[]; total: number };

const PILE_HEIGHT = 40;

export function BacklogPile({ username, games, total }: BacklogPileProps) {
  const shown = games.slice(0, PILE_HEIGHT);
  return (
    <aside id="backlog" aria-labelledby="backlog-title" className="shelf-section pile">
      <h2 id="backlog-title" className="display text-3xl sm:text-4xl">
        The backlog
      </h2>
      <p className="mt-3 text-mute">{total === 0 ? "Nothing waiting." : `${plural(total, "game")} waiting.`}</p>
      <ol hidden={total === 0}>
        {shown.map((game, index) => (
          <li key={game.slug} style={pileTilt(game.name) as CSSProperties}>
            <Link href={gameHref(game.slug)} aria-label={game.name} title={game.name}>
              <Case pose="flat" game={game} topCover={index === 0} />
            </Link>
          </li>
        ))}
      </ol>
      {total > shown.length && (
        <Link href={diaryHref(username, "backlog")} className="link inline-flex min-h-11 items-center font-semibold">
          {total - shown.length} more underneath, see all {total}
        </Link>
      )}
    </aside>
  );
}
