import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { GameCover } from "@/components/game-cover";
import { Hearts } from "@/components/hearts";
import { LogActions } from "@/components/log-actions";
import { QuickLog } from "@/components/quick-log";
import { ReviewText } from "@/components/review-text";
import { StatusMark } from "@/components/status-mark";
import type { LogStatus } from "@/lib/log";
import { gameHref, profilePath } from "@/lib/params";
import type { Log } from "@/lib/social";

export type LogEntryProps = { log: Log; showUser: boolean; canLike: boolean; eagerCover?: boolean; returnTo?: string; editable?: boolean };

export const PHRASE: Record<LogStatus, string> = { played: "played", playing: "is playing", backlog: "wants to play" };

export function LogEntry({ log, showUser, canLike, eagerCover, returnTo, editable }: LogEntryProps) {
  const { status, rating, review, reviewHidden, user, game } = log;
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
        <ReviewText text={review} hidden={reviewHidden} clamp="line-clamp-3" className="max-w-[62ch]" />
        <LogActions log={log} canLike={canLike} returnTo={returnTo}>
          {editable && <QuickLog slug={game.slug} name={game.name} returnTo={profilePath(user.username)} variant="row" />}
        </LogActions>
      </div>
    </article>
  );
}
