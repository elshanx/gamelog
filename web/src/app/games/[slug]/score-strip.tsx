import Link from "next/link";
import type { ReactNode } from "react";
import { ScoreBox } from "@/components/score-box";
import { plural } from "@/lib/format";
import { recentScores, showsAverage } from "@/lib/log";
import type { GameStats, Log } from "@/lib/social";

function Score({ rating, children }: { rating: number; children: ReactNode }) {
  return (
    <li className="-ml-0.5 flex max-w-22 min-w-0 flex-1 flex-col gap-1 text-center text-xs">
      <ScoreBox rating={rating} size="strip" />
      {children}
    </li>
  );
}

export function ScoreStrip({ logs, stats }: { logs: Log[]; stats: GameStats }) {
  if (stats.averageRating === null) {
    return <p className="border-y border-rule py-3 text-ink-muted">No scores yet. Nobody has rated this game.</p>;
  }
  const scores = recentScores(logs);
  return (
    <ul aria-label="Scores" className="flex items-start pl-0.5">
      {scores.map(({ id, rating, user }) => (
        <Score key={id} rating={rating}>
          <Link href={`/u/${encodeURIComponent(user.username)}`} className="link line-clamp-2 px-1 wrap-anywhere">
            {user.displayName}
          </Link>
        </Score>
      ))}
      {showsAverage(scores.length, stats.ratingCount) && (
        <Score rating={stats.averageRating}>
          <span className="px-1 font-semibold tabular-nums">
            Average
            <br />
            {plural(stats.ratingCount, "rating")}
          </span>
        </Score>
      )}
    </ul>
  );
}
