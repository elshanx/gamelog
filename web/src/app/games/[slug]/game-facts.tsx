import { DateText } from "@/components/date-text";
import { GameCover } from "@/components/game-cover";
import type { Game } from "@/lib/games";

export function GameFacts({ game }: { game: Game }) {
  const { name, coverUrl, releaseDate, genres, platforms, stats } = game;
  const facts = [
    { term: "Released", detail: releaseDate && <DateText value={releaseDate} /> },
    { term: "Genres", detail: genres.join(", ") },
    { term: "Platforms", detail: platforms.join(", ") },
    { term: "Logs", detail: <span className="tabular-nums">{stats.logCount}</span> },
  ];
  return (
    <div className="flex items-start gap-4 lg:flex-col">
      <GameCover
        name={name}
        coverUrl={coverUrl}
        alt={`${name} cover`}
        sizes="(min-width: 64rem) 13rem, 8rem"
        className="w-24 shrink-0 sm:w-32 lg:w-full"
        eager
      />
      <dl className="min-w-0 flex-1 text-sm lg:w-full">
        {facts
          .filter(({ detail }) => detail)
          .map(({ term, detail }) => (
            <div key={term} className="border-b border-rule py-1.5">
              <dt className="text-ink-muted">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
}
