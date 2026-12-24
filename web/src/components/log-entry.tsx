import Link from "next/link";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { ClampedText } from "@/components/clamped-text";
import { DateText } from "@/components/date-text";
import { GameCover } from "@/components/game-cover";
import { GgButton } from "@/components/gg-button";
import { Hearts } from "@/components/hearts";
import { StatusMark } from "@/components/status-mark";
import type { Log } from "@/lib/social";
import { STATUS_VERB } from "@/lib/stage";
import { safeTheme } from "@/lib/theme";

export type LogEntryProps = {
  log: Log;
  showUser: boolean;
  showGame: boolean;
  canLike: boolean;
  eagerCover?: boolean;
  compact?: boolean;
};

export function LogEntry({ log, showUser, showGame, canLike, eagerCover, compact }: LogEntryProps) {
  const { id, status, rating, review, createdAt, likeCount, likedByViewer, user, game } = log;
  const gameHref = `/games/${encodeURIComponent(game.slug)}`;
  const player = (
    <Link href={`/u/${encodeURIComponent(user.username)}`} className="title-link font-bold text-ink">
      {user.displayName}
    </Link>
  );
  return (
    <article
      className="group flex flex-wrap items-start gap-x-4 gap-y-3 py-4.5 sm:flex-nowrap sm:gap-x-5"
      style={{ "--heart": safeTheme(game.theme).accent } as CSSProperties}
    >
      {showGame && (
        <Link href={gameHref} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <GameCover
            name={game.name}
            coverUrl={game.coverUrl}
            sizes="5rem"
            className="block w-15 transition-transform duration-200 ease-snap group-hover:-translate-y-1 group-hover:-rotate-3 sm:w-19"
            eager={eagerCover}
          />
        </Link>
      )}
      <div className={`min-w-0 flex-1 ${showGame ? "basis-[calc(100%-5rem)]" : "basis-full"} sm:basis-0`}>
        <h3 className="display text-xl wrap-anywhere">
          {showGame ? (
            <Link href={gameHref} className="title-link">
              {game.name}
            </Link>
          ) : (
            player
          )}
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.9375rem] text-mute">
          {showUser && showGame ? (
            <>
              <Avatar name={user.displayName} src={user.avatarUrl} size="s" />
              <span className="min-w-0 wrap-anywhere">
                {player} {STATUS_VERB[status]}
              </span>
            </>
          ) : (
            <span className="capitalize">
              <StatusMark status={status} />
            </span>
          )}
          {rating !== null && <Hearts rating={rating} size="s" />}
          {!compact && <DateText value={createdAt} />}
        </p>
        {review && (
          <div className="mt-1.5 max-w-[62ch]">
            {compact ? <ClampedText text={review} clamp="line-clamp-3" /> : <p className="wrap-anywhere whitespace-pre-line">{review}</p>}
          </div>
        )}
      </div>
      <div className={showGame ? "ml-19 sm:ml-0" : ""}>
        <GgButton logId={id} count={likeCount} liked={likedByViewer} canGive={canLike} name={user.displayName} />
      </div>
    </article>
  );
}
