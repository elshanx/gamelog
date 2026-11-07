import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ApiError } from "@/lib/api";
import { searchGames, type GameSummary } from "@/lib/games";

type SearchParams = Promise<{ q?: string | string[] }>;

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await searchParams;
  const query = Array.isArray(q) ? q[0] : q;
  if (query === undefined) return null;

  let games: GameSummary[];
  try {
    games = await searchGames(query);
  } catch (error) {
    if (error instanceof ApiError && error.code === "invalid_query") {
      return <p role="alert">{error.message}</p>;
    }
    throw error;
  }

  if (games.length === 0) return <p>No games found</p>;
  return (
    <ul className="space-y-4">
      {games.map(({ id, slug, name, coverUrl, releaseYear }) => (
        <li key={id}>
          <Link href={`/games/${slug}`} className="flex items-center gap-4">
            {coverUrl && <Image src={coverUrl} alt="" width={264} height={374} className="h-auto w-16" />}
            <span>
              {name}
              {releaseYear !== null && ` (${releaseYear})`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function GamesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="space-y-6 p-6">
      <h1>Games</h1>
      <form action="/games" method="get" className="flex gap-2">
        <label htmlFor="q">Search games</label>
        <input id="q" name="q" type="search" required maxLength={100} className="border" />
        <button type="submit">Search</button>
      </form>
      <Suspense fallback={<p>Loading...</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
