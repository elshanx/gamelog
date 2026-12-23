import Link from "next/link";
import { DateText } from "@/components/date-text";
import { GameCover } from "@/components/game-cover";
import { LikeControl } from "@/components/like-control";
import { ScoreBox } from "@/components/score-box";
import { StatusMark } from "@/components/status-mark";
import type { Log } from "@/lib/social";

type LogEntryProps = {
  log: Log;
  showUser: boolean;
  showGame: boolean;
  canLike: boolean;
  eagerCover: boolean;
};

export function LogEntry({ log, showUser, showGame, canLike, eagerCover }: LogEntryProps) {
  const { id, status, rating, review, createdAt, likeCount, likedByViewer, user, game } = log;
  const player = (
    <Link href={`/u/${encodeURIComponent(user.username)}`} className="title-link">
      {user.displayName}
    </Link>
  );
  return (
    <article className="flex items-start gap-3 py-4 sm:gap-4">
      {showGame && (
        <GameCover
          name={game.name}
          coverUrl={game.coverUrl}
          sizes="4rem"
          className="w-12 shrink-0 sm:w-16"
          eager={eagerCover}
        />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <h3 className="condensed text-xl wrap-anywhere sm:text-2xl">
            {showGame ? (
              <Link href={`/games/${encodeURIComponent(game.slug)}`} className="title-link">
                {game.name}
              </Link>
            ) : (
              player
            )}
          </h3>
          <p className="text-sm text-ink-muted">
            {showGame && showUser && (
              <>
                <span className="font-semibold text-ink">{player}</span>,{" "}
              </>
            )}
            <StatusMark status={status} />, <DateText value={createdAt} />
          </p>
        </div>
        {review && <p className="max-w-[70ch] whitespace-pre-line wrap-anywhere">{review}</p>}
        <LikeControl logId={id} count={likeCount} liked={likedByViewer} canLike={canLike} />
      </div>
      {rating !== null && <ScoreBox rating={rating} size="entry" />}
    </article>
  );
}
