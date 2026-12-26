import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Section } from "@/components/section";
import { formatHearts, recentScores } from "@/lib/log";
import { profilePath } from "@/lib/params";
import type { Log } from "@/lib/social";

export function FriendRatings({ logs }: { logs: Log[] }) {
  const scores = recentScores(logs, logs.length);
  if (scores.length === 0) return null;
  return (
    <Section title="Friends">
      <ul className="flex flex-wrap gap-4">
        {scores.map(({ id, rating, user }) => (
          <li key={id}>
            <Link
              href={profilePath(user.username)}
              aria-label={`${user.displayName}, ${formatHearts(rating)} of 5 hearts`}
              title={user.displayName}
              className="grid min-w-11 justify-items-center gap-1 text-xs font-semibold tabular-nums"
            >
              <Avatar name={user.displayName} src={user.avatarUrl} size="m" />
              <span aria-hidden="true">{formatHearts(rating)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
