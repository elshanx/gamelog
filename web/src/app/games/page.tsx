import type { Metadata } from "next";
import { Suspense } from "react";
import { FormError } from "@/components/form-error";
import { PageTitle } from "@/components/page-title";
import { SearchForm } from "@/components/search-form";
import { ApiError } from "@/lib/api";
import { searchGames, type GameSummary } from "@/lib/games";
import { firstParam } from "@/lib/params";
import { GameGrid, GameGridSkeleton } from "./game-grid";

type SearchParams = Promise<{ q?: string | string[] }>;

export const metadata: Metadata = { title: "Search games" };

async function Search({ searchParams }: { searchParams: SearchParams }) {
  const query = firstParam((await searchParams).q);
  return <SearchForm key={query} id="games-q" tone="page" defaultValue={query} />;
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const query = firstParam((await searchParams).q);
  if (query === undefined) return <p className="text-mute">Search by title to find a game and log it.</p>;

  let games: GameSummary[];
  try {
    games = await searchGames(query);
  } catch (error) {
    if (error instanceof ApiError && error.code === "invalid_query") {
      return <FormError message="Enter a game title of 1 to 100 characters." />;
    }
    throw error;
  }

  if (games.length === 0) {
    return <p className="wrap-anywhere">No games match “{query}”. Check the spelling or try a shorter title.</p>;
  }
  return <GameGrid games={games} />;
}

export default function GamesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="page-frame space-y-6">
      <PageTitle>Games</PageTitle>
      <div className="max-w-md">
        <Suspense fallback={<SearchForm id="games-q" tone="page" />}>
          <Search searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={<GameGridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
