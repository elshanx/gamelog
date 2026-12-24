import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ClampedText } from "@/components/clamped-text";
import { DateText } from "@/components/date-text";
import { GgButton } from "@/components/gg-button";
import { Hearts } from "@/components/hearts";
import type { Log } from "@/lib/social";
import { STATUS_VERB } from "@/lib/stage";

export function Review({ log, viewerId }: { log: Log; viewerId: number | undefined }) {
  const { id, status, rating, review, createdAt, likeCount, likedByViewer, user, game } = log;
  const own = user.id === viewerId;
  const profile = `/u/${encodeURIComponent(user.username)}`;
  return (
    <article className="flex items-start gap-3.5 py-5 sm:gap-5">
      <Link href={profile} tabIndex={-1} aria-hidden="true" className="shrink-0 rounded-full">
        <Avatar name={user.displayName} src={user.avatarUrl} size="l" />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="display text-xl wrap-anywhere">
          <Link href={profile} className="title-link">
            {user.displayName}
          </Link>
          {own && <span className="ml-2 font-sans text-sm font-semibold tracking-normal text-mute">you</span>}
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.9375rem] text-mute">
          <span>{STATUS_VERB[status]}</span>
          {rating !== null && <Hearts rating={rating} size="s" />}
          <DateText value={createdAt} />
        </p>
        {review && (
          <div className="mt-2 max-w-[62ch]">
            <ClampedText text={review} clamp="line-clamp-5" />
          </div>
        )}
        <div className="mt-2 flex">
          <GgButton
            logId={id}
            count={likeCount}
            liked={likedByViewer}
            canGive={viewerId !== undefined && !own}
            name={user.displayName}
            returnTo={`/games/${encodeURIComponent(game.slug)}`}
          />
        </div>
      </div>
    </article>
  );
}
