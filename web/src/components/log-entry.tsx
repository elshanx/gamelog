import Link from "next/link";
import { likeLogAction } from "@/app/actions";
import { Stars } from "@/components/stars";
import type { Log } from "@/lib/social";

type LogEntryProps = {
  log: Log;
  showUser: boolean;
  showGame: boolean;
  canLike: boolean;
};

export function LogEntry({ log, showUser, showGame, canLike }: LogEntryProps) {
  const { id, status, rating, review, createdAt, likeCount, likedByViewer, user, game } = log;
  return (
    <article className="space-y-1">
      <p>
        {showUser && (
          <Link href={`/u/${encodeURIComponent(user.username)}`}>{user.displayName}</Link>
        )}{" "}
        <span>{status}</span>{" "}
        {showGame && <Link href={`/games/${encodeURIComponent(game.slug)}`}>{game.name}</Link>}
      </p>
      {rating !== null && (
        <p>
          <Stars rating={rating} />
        </p>
      )}
      {review && <p>{review}</p>}
      <p>
        <time dateTime={createdAt}>{createdAt.slice(0, 10)}</time>
      </p>
      {canLike ? (
        <form action={likeLogAction.bind(null, id, !likedByViewer)}>
          <button type="submit" aria-pressed={likedByViewer}>
            Like ({likeCount})
          </button>
        </form>
      ) : (
        <p>Likes: {likeCount}</p>
      )}
    </article>
  );
}
