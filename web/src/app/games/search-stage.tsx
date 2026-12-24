"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useState } from "react";
import { buttonClass } from "@/components/class-names";
import { GameRoom } from "@/components/game-room";
import { longestWordLength } from "@/lib/format";
import type { GameSummary } from "@/lib/games";
import { gameHref } from "@/lib/params";
import { SearchShelf } from "./search-shelf";
import type { Shelf } from "./shelves";

function FocusedGame({ game: { slug, name, releaseYear } }: { game: GameSummary }) {
  const size = { "--len": name.length, "--word": longestWordLength(name) } as CSSProperties;
  return (
    <div className="find-hero page-width">
      <div key={slug} className="rise pool">
        {releaseYear !== null && <p className="mb-1 font-semibold text-mute tabular-nums">{releaseYear}</p>}
        <p className="display find-title leading-[1.15]" style={size}>
          {name}
        </p>
        <Link href={gameHref(slug)} aria-label={`Open ${name}`} className={`${buttonClass("primary")} mt-4`}>
          Open game
        </Link>
      </div>
    </div>
  );
}

export function SearchStage({ shelves }: { shelves: Shelf[] }) {
  const games = shelves.flatMap((shelf) => shelf.games);
  const [focused, setFocused] = useState("");
  const current = games.find(({ slug }) => slug === focused) ?? games[0];
  return (
    <>
      <GameRoom game={current} />
      <FocusedGame game={current} />
      <div className="find-body">
        <div className="page-width space-y-10">
          {shelves.map(({ title, games: onShelf }, index) => (
            <section key={title} aria-label={title}>
              <h2 className="display mb-4 text-xl wrap-anywhere sm:text-2xl">{title}</h2>
              <SearchShelf games={onShelf} current={current.slug} eager={index === 0} onFocusGame={setFocused} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
