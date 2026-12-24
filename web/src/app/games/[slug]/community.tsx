import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Hearts } from "@/components/hearts";
import { plural } from "@/lib/format";
import { formatHearts, recentScores } from "@/lib/log";
import type { GameStats, Log } from "@/lib/social";
import { averageHearts } from "./game-info";

export function Community({ stats, logs }: { stats: GameStats; logs: Log[] }) {
  const { averageRating, ratingCount } = stats;
  if (averageRating === null) {
    return (
      <div className="community">
        <p className="text-mute">No ratings yet. Yours would be the first.</p>
      </div>
    );
  }
  const scores = recentScores(logs, 6);
  return (
    <div className="community">
      <div className="flex items-center gap-4">
        <p className="display community-average">
          {averageHearts(averageRating)}
          <span className="sr-only"> of 5 hearts</span>
        </p>
        <div>
          <span aria-hidden="true">
            <Hearts rating={Math.round(averageRating)} size="l" />
          </span>
          <p className="text-sm text-mute">average from {plural(ratingCount, "player")}</p>
        </div>
      </div>
      {scores.length > 0 && (
        <ul aria-label="Latest ratings" className="flex flex-wrap gap-3.5">
          {scores.map(({ id, rating, user }) => (
            <li key={id}>
              <Link
                href={`/u/${encodeURIComponent(user.username)}`}
                aria-label={`${user.displayName}, ${formatHearts(rating)} of 5 hearts`}
                title={user.displayName}
                className="community-score"
              >
                <Avatar name={user.displayName} src={user.avatarUrl} size="m" />
                <span aria-hidden="true">{formatHearts(rating)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
