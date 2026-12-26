import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ClampedText } from "@/components/clamped-text";
import { DateText } from "@/components/date-text";
import { GameCover } from "@/components/game-cover";
import { GgButton } from "@/components/gg-button";
import { Hearts } from "@/components/hearts";
import { QuickLog } from "@/components/quick-log";
import { StatusMark } from "@/components/status-mark";
import type { LogStatus } from "@/lib/log";
import { gameHref, profilePath } from "@/lib/params";
import type { Log } from "@/lib/social";

export type LogEntryProps = { log: Log; showUser: boolean; canLike: boolean; eagerCover?: boolean; returnTo?: string; editable?: boolean };

const PHRASE: Record<LogStatus, string> = { played: "played", playing: "is playing", backlog: "wants to play" };

export function LogEntry({ log, showUser, canLike, eagerCover, returnTo, editable }: LogEntryProps) {
  const { id, status, rating, review, updatedAt, likeCount, likedByViewer, user, game } = log;
  const href = gameHref(game.slug);
  return (
    <article className="flex gap-3 py-3">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="w-12 shrink-0 self-start">
        <GameCover name={game.name} coverUrl={game.coverUrl} sizes="3rem" className="w-full rounded-sm!" eager={eagerCover} />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="wrap-anywhere">
          {showUser && (
            <>
              <Link href={profilePath(user.username)} className="title-link font-semibold">
                <Avatar name={user.displayName} src={user.avatarUrl} size="s" className="mr-1.5 align-middle" />
                <bdi>{user.displayName}</bdi>
              </Link>{" "}
              {PHRASE[status]}{" "}
            </>
          )}
          <Link href={href} className="title-link font-semibold">
            {game.name}
          </Link>{" "}
          {rating !== null && <Hearts rating={rating} size="s" />}
        </h3>
        {!showUser && (
          <p className="text-mute capitalize">
            <StatusMark status={status} />
          </p>
        )}
        {review && (
          <div className="mt-0.5 max-w-[62ch] text-soft">
            <ClampedText text={review} clamp="line-clamp-3" />
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-mute">
          <DateText value={updatedAt} />
          <GgButton logId={id} count={likeCount} liked={likedByViewer} canGive={canLike} name={user.displayName} returnTo={returnTo} />
          {editable && <QuickLog slug={game.slug} name={game.name} returnTo={profilePath(user.username)} variant="row" />}
        </div>
      </div>
    </article>
  );
}
