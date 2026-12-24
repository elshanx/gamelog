import Link from "next/link";
import type { CSSProperties, MouseEvent } from "react";
import { Avatar } from "@/components/avatar";
import { GameCover } from "@/components/game-cover";
import type { StageEntry } from "@/lib/stage";
import { safeTheme } from "@/lib/theme";

type DockTileProps = { entry: StageEntry; side: "before" | "current" | "after"; eager: boolean; onSelect: () => void };

const opensInPlace = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

export function DockTile({ entry: { log, own }, side, eager, onSelect }: DockTileProps) {
  const { game, user } = log;
  const current = side === "current";
  return (
    <li className="tile" data-side={side} style={{ "--ring": safeTheme(game.theme).accent } as CSSProperties}>
      <Link
        href={`/games/${encodeURIComponent(game.slug)}`}
        tabIndex={current ? 0 : -1}
        aria-current={current ? "true" : undefined}
        aria-label={own ? game.name : `${game.name}, logged by ${user.displayName}`}
        draggable={false}
        onClick={(event) => {
          if (current || !opensInPlace(event)) return;
          event.preventDefault();
          onSelect();
        }}
      >
        <div className="tile-frame">
          <GameCover name={game.name} coverUrl={game.coverUrl} sizes="128px" className="block w-full" eager={eager} />
        </div>
        {!own && (
          <span className="tile-badge">
            <Avatar name={user.displayName} src={user.avatarUrl} size="s" className="" />
          </span>
        )}
      </Link>
    </li>
  );
}
