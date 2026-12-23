import Link from "next/link";
import { GameCover } from "@/components/game-cover";
import { Bar, Loading } from "@/components/skeleton";
import type { GameSummary } from "@/lib/games";

const GRID = "grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-6";

export function GameGrid({ games }: { games: GameSummary[] }) {
  return (
    <ul className={`${GRID} border-t-2 border-ink pt-4`}>
      {games.map(({ id, slug, name, coverUrl, releaseYear }, index) => (
        <li key={id}>
          <Link href={`/games/${slug}`} className="group flex h-full flex-col gap-1 hover:bg-tint">
            <GameCover
              name={name}
              coverUrl={coverUrl}
              sizes="(min-width: 64rem) 11rem, 33vw"
              className="w-full"
              eager={index < 6}
            />
            <span className="condensed text-lg wrap-anywhere group-hover:text-blue group-hover:underline">{name}</span>
            {releaseYear !== null && <span className="text-sm text-ink-muted tabular-nums">{releaseYear}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function GameGridSkeleton() {
  return (
    <Loading>
      <div className={GRID}>
        {["a", "b", "c", "d", "e", "f"].map((cell) => (
          <div key={cell} className="space-y-1">
            <Bar className="aspect-[264/374] w-full" />
            <Bar className="h-5 w-3/4" />
          </div>
        ))}
      </div>
    </Loading>
  );
}
