import { Hearts } from "@/components/hearts";
import { Section } from "@/components/section";
import { plural } from "@/lib/format";
import { formatHearts } from "@/lib/log";
import type { GameStats } from "@/lib/social";
import { averageHearts } from "./game-info";

function Distribution({ counts }: { counts: number[] }) {
  const most = Math.max(...counts);
  const bars = counts.map((count, index) => ({ hearts: formatHearts(index + 1), count }));
  return (
    <div className="max-w-80 min-w-0 flex-1">
      <ol aria-label="Rating distribution" className="flex h-16 items-end gap-0.5">
        {bars.map(({ hearts, count }) => (
          <li key={hearts} title={`${plural(Number(hearts), "heart")}: ${plural(count, "rating")}`} className="flex h-full flex-1 items-end">
            <span aria-hidden="true" className="block min-h-px w-full bg-mute/55" style={{ height: `${(count / most) * 100}%` }} />
            <span className="sr-only">
              {plural(Number(hearts), "heart")}: {count}
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden="true" className="flex justify-between text-xs text-mute">
        <span>0.5</span>
        <span>5</span>
      </p>
    </div>
  );
}

export function Ratings({ stats: { averageRating, ratingCount, ratings } }: { stats: GameStats }) {
  if (averageRating === null) return null;
  return (
    <Section title="Ratings">
      <div className="flex items-end gap-6">
        <div className="shrink-0">
          <p className="text-3xl font-bold tabular-nums">
            {averageHearts(averageRating)}
            <span className="sr-only"> of 5 hearts</span>
          </p>
          <span aria-hidden="true" className="block">
            <Hearts rating={Math.round(averageRating)} size="s" />
          </span>
          <p className="text-xs text-mute">{plural(ratingCount, "rating")}</p>
        </div>
        <Distribution counts={ratings} />
      </div>
    </Section>
  );
}
