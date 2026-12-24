"use client";

import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { Case } from "@/components/case";
import { plural } from "@/lib/format";
import { formatHearts } from "@/lib/log";
import type { ShelfGame, ShelfGroup } from "@/lib/shelf";
import { spineSize } from "@/lib/spine-tone";
import { useTakeover } from "./profile-stage";
import { SpineDetail } from "./spine-detail";
import { SpineScore } from "./spine-score";

const PULL = 46;
const COVER_REACH = 112;

function keepInView({ currentTarget }: { currentTarget: HTMLElement }) {
  const spare = document.documentElement.clientWidth - currentTarget.getBoundingClientRect().right;
  currentTarget.style.setProperty("--pull", `${PULL + Math.max(0, COVER_REACH - spare)}px`);
}

type SpineProps = { game: ShelfGame; open: boolean; onSelect: (event: MouseEvent<HTMLButtonElement>) => void };

function Spine({ game, open, onSelect }: SpineProps) {
  const { name, rating } = game;
  const score = rating === null ? "not rated" : `${formatHearts(rating)} of 5 hearts`;
  return (
    <button
      type="button"
      className="spine"
      aria-expanded={open}
      aria-label={`${name}, ${score}`}
      onClick={onSelect}
      onPointerEnter={keepInView}
      onFocus={keepInView}
    >
      <Case pose="spine" game={game} style={spineSize(name) as CSSProperties} foot={rating === null ? null : <SpineScore rating={rating} />} />
    </button>
  );
}

function useOpenSpine() {
  const takeover = useTakeover();
  const [open, setOpen] = useState<{ game: ShelfGame; spine: HTMLButtonElement; byKeyboard: boolean } | null>(null);

  useEffect(() => () => takeover(null), [takeover]);

  const close = () => {
    open?.spine.focus();
    setOpen(null);
    takeover(null);
  };

  const select = (game: ShelfGame, { currentTarget: spine, detail }: MouseEvent<HTMLButtonElement>) => {
    if (open?.game.slug === game.slug) return close();
    setOpen({ game, spine, byKeyboard: detail === 0 });
    takeover(game);
    requestAnimationFrame(() => spine.scrollIntoView({ block: "nearest" }));
  };

  return { open, select, close };
}

export function PlayedShelf({ groups, counted }: { groups: ShelfGroup[]; counted: boolean }) {
  const { open, select, close } = useOpenSpine();
  return (
    <div onKeyDown={(event) => event.key === "Escape" && open && close()}>
      {groups.map(({ label, games }) => (
        <div key={label} className="mt-7 first:mt-0">
          <h3 className="display mb-5 flex items-baseline gap-3 text-2xl sm:text-3xl">
            {label}
            {counted && <span className="font-sans text-sm font-medium tracking-normal text-mute">{plural(games.length, "game")}</span>}
          </h3>
          <ul className="ledge">
            {games.map((game) => (
              <li key={game.slug}>
                <Spine game={game} open={open?.game.slug === game.slug} onSelect={(event) => select(game, event)} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {open && <SpineDetail key={open.game.slug} game={open.game} focus={open.byKeyboard} onClose={close} />}
    </div>
  );
}
