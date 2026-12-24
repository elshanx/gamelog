import Link from "next/link";
import { Case } from "@/components/case";
import { Hearts } from "@/components/hearts";
import { formatHearts } from "@/lib/log";
import { gameHref } from "@/lib/params";
import type { ShelfGame } from "@/lib/shelf";
import { diaryHref } from "./profile-info";

type NowPlayingProps = { username: string; games: ShelfGame[]; total: number };

export function NowPlaying({ username, games, total }: NowPlayingProps) {
  return (
    <section id="now-playing" aria-labelledby="now-playing-title" className="shelf-section">
      <h2 id="now-playing-title" className="display mb-6 text-3xl sm:text-4xl">
        Now playing
      </h2>
      <ul className="ledge faceouts">
        {games.map((game) => (
          <li key={game.slug}>
            <Link
              href={gameHref(game.slug)}
              className="faceout"
              aria-label={game.rating === null ? game.name : `${game.name}, ${formatHearts(game.rating)} of 5 hearts`}
              title={game.name}
            >
              <Case game={game} sizes="9rem" />
              {game.rating !== null && (
                <span aria-hidden="true" className="faceout-score">
                  <Hearts rating={game.rating} size="s" />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {total > games.length && (
        <p className="mt-4 text-mute">
          Showing {games.length} of {total}.{" "}
          <Link href={diaryHref(username, "playing")} className="link">
            See all in the diary
          </Link>
        </p>
      )}
    </section>
  );
}
