import Link from "next/link";
import type { ReactNode } from "react";
import { Hearts } from "@/components/hearts";
import { formatHearts, recentScores, showsAverage } from "@/lib/log";
import { plural } from "@/lib/format";
import type { GameStats, Log } from "@/lib/social";

function Score({ rating, children }: { rating: number; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col items-start gap-1">
      <span className="flex items-center gap-2">
        <Hearts rating={rating} size="m" />
        <span aria-hidden="true" className="display text-base tabular-nums">
          {formatHearts(rating)}
        </span>
      </span>
      {children}
    </li>
  );
}

export function ScoreStrip({ logs, stats }: { logs: Log[]; stats: GameStats }) {
  if (stats.averageRating === null) {
    return <p className="text-mute">No scores yet. Nobody has rated this game.</p>;
  }
  const scores = recentScores(logs);
  return (
    <ul aria-label="Scores" className="flex flex-wrap items-start gap-x-8 gap-y-4 text-sm">
      {scores.map(({ id, rating, user }) => (
        <Score key={id} rating={rating}>
          <Link href={`/u/${encodeURIComponent(user.username)}`} className="link max-w-32 wrap-anywhere">
            {user.displayName}
          </Link>
        </Score>
      ))}
      {showsAverage(scores.length, stats.ratingCount) && (
        <Score rating={stats.averageRating}>
          <span className="font-semibold tabular-nums">Average, {plural(stats.ratingCount, "rating")}</span>
        </Score>
      )}
    </ul>
  );
}
