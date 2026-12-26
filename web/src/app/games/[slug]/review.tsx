import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ClampedText } from "@/components/clamped-text";
import { DateText } from "@/components/date-text";
import { GgButton } from "@/components/gg-button";
import { Hearts } from "@/components/hearts";
import { STATUS_VERB } from "@/lib/feed";
import { profilePath } from "@/lib/params";
import { gamePath } from "@/lib/return-path";
import type { Log } from "@/lib/social";

export function Review({ log, viewerId }: { log: Log; viewerId: number | undefined }) {
  const { id, status, rating, review, updatedAt, likeCount, likedByViewer, user, game } = log;
  const own = user.id === viewerId;
  const profile = profilePath(user.username);
  return (
    <article className="flex items-start gap-3 py-3">
      <Link href={profile} tabIndex={-1} aria-hidden="true" className="shrink-0 rounded-full">
        <Avatar name={user.displayName} src={user.avatarUrl} size="m" />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="wrap-anywhere">
          <Link href={profile} className="title-link font-semibold">
            <bdi>{user.displayName}</bdi>
          </Link>{" "}
          {own && <span className="text-mute">(you) </span>}
          {rating !== null && <Hearts rating={rating} size="s" />}{" "}
          <span className="text-xs text-mute">
            {STATUS_VERB[status]} · <DateText value={updatedAt} />
          </span>
        </h3>
        {review && (
          <div className="mt-0.5 max-w-[70ch] text-soft">
            <ClampedText text={review} clamp="line-clamp-5" />
          </div>
        )}
        <div className="mt-1 flex">
          <GgButton
            logId={id}
            count={likeCount}
            liked={likedByViewer}
            canGive={viewerId !== undefined && !own}
            name={user.displayName}
            returnTo={gamePath(game.slug)}
          />
        </div>
      </div>
    </article>
  );
}
