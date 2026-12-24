import Link from "next/link";
import type { CSSProperties } from "react";
import { longestWordLength } from "@/lib/format";
import type { Game } from "@/lib/games";
import { gameFacts } from "./game-info";
import { Icon } from "./icons";

export function GameHead({ game }: { game: Game }) {
  const { name } = game;
  const facts = gameFacts(game);
  const size = { "--len": name.length, "--word": longestWordLength(name) } as CSSProperties;
  return (
    <>
      <Link href="/" className="back-link">
        <Icon name="back" />
        Diary
      </Link>
      <header className="game-head pool">
        <h1 className="display game-title" data-long={name.length > 60 || undefined} style={size}>
          {name}
        </h1>
        {facts.length > 0 && (
          <p className="game-facts">
            {facts.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
          </p>
        )}
      </header>
    </>
  );
}
