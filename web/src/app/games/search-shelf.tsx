import Link from "next/link";
import type { KeyboardEvent } from "react";
import { Case } from "@/components/case";
import type { GameSummary } from "@/lib/games";
import { gameHref } from "@/lib/params";
import { gridStep } from "./grid-step";

type SearchShelfProps = {
  games: GameSummary[];
  current: string;
  eager: boolean;
  onFocusGame: (slug: string) => void;
};

function moveFocus(event: KeyboardEvent<HTMLUListElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const links = [...event.currentTarget.querySelectorAll("a")];
  const columns = links.filter((link) => link.parentElement?.offsetTop === links[0].parentElement?.offsetTop).length;
  const target = gridStep(event.key, links.indexOf(event.target as HTMLAnchorElement), columns, links.length);
  if (target === null) return;
  event.preventDefault();
  links[target].focus();
}

export function SearchShelf({ games, current, eager, onFocusGame }: SearchShelfProps) {
  return (
    <ul className="find-grid" onKeyDown={moveFocus}>
      {games.map((game, index) => (
        <li key={game.slug}>
          <Link
            href={gameHref(game.slug)}
            className="find-game"
            data-current={game.slug === current || undefined}
            aria-label={game.releaseYear === null ? game.name : `${game.name}, ${game.releaseYear}`}
            onFocus={() => onFocusGame(game.slug)}
            onPointerEnter={(event) => event.pointerType === "mouse" && onFocusGame(game.slug)}
          >
            <span className="find-stand">
              <Case game={game} sizes="(max-width: 47.5rem) 30vw, 10rem" eager={eager && index < 6} />
            </span>
            <span className="find-caption">
              <span className="display find-name line-clamp-2 leading-snug max-sm:line-clamp-3 max-sm:text-[0.8125rem] max-sm:[font-stretch:100%]">{game.name}</span>
              {game.releaseYear !== null && <span className="mt-1 block text-sm text-mute tabular-nums">{game.releaseYear}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
