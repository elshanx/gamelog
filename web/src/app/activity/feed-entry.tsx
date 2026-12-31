import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { GameCover } from "@/components/game-cover";
import { Hearts } from "@/components/hearts";
import { LogActions } from "@/components/log-actions";
import { PHRASE } from "@/components/log-entry";
import { QuickLog } from "@/components/quick-log";
import { ReviewText } from "@/components/review-text";
import { gameHref, profilePath } from "@/lib/params";
import type { Log } from "@/lib/social";

type FeedEntryProps = { log: Log; viewer: string; returnTo: string; eager: boolean };

export function FeedEntry({ log, viewer, returnTo, eager }: FeedEntryProps) {
  const { status, rating, review, reviewHidden, user, game } = log;
  const href = gameHref(game.slug);
  return (
    <article className="flex gap-4 py-4">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="w-16 shrink-0 self-start">
        <GameCover name={game.name} coverUrl={game.coverUrl} sizes="4rem" className="w-full" eager={eager} />
      </Link>
      <div className="flex min-h-[5.33rem] min-w-0 flex-1 flex-col">
        <p className="flex min-w-0 items-center gap-1.5 text-mute">
          <Link href={profilePath(user.username)} className="title-link flex min-w-0 items-center gap-1.5 font-semibold text-soft">
            <Avatar name={user.displayName} src={user.avatarUrl} size="s" className="size-5! text-[0.5rem]!" />
            <bdi className="truncate">{user.displayName}</bdi>
          </Link>
          <span className="shrink-0">{PHRASE[status]}</span>
        </p>
        <h3 className="mt-0.5 flex flex-wrap items-center gap-x-2.5 wrap-anywhere">
          <Link href={href} className="title-link text-base font-bold">
            {game.name}
          </Link>
          {rating !== null && <Hearts rating={rating} size="s" />}
        </h3>
        <ReviewText text={review} hidden={reviewHidden} clamp="line-clamp-3" className="max-w-[62ch] py-1 text-[0.9375rem]" />
        <LogActions log={log} canLike={user.username !== viewer} returnTo={returnTo} className="mt-auto pt-1">
          <QuickLog slug={game.slug} name={game.name} returnTo={returnTo} variant="text" />
        </LogActions>
      </div>
    </article>
  );
}
