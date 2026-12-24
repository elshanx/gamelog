import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchForm } from "@/components/search-form";
import { truncate } from "@/lib/format";
import { firstParam } from "@/lib/params";
import { parseQuery } from "./query";
import { Results } from "./results";
import { SearchSkeleton } from "./search-skeleton";

type SearchParams = Promise<{ q?: string | string[] }>;

type Props = { searchParams: SearchParams };

const rawQuery = async (searchParams: SearchParams) => firstParam((await searchParams).q);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parseQuery(await rawQuery(searchParams));
  return { title: query.kind === "ok" ? `Search: ${truncate(query.text, 40)}` : "Search games" };
}

async function Search({ searchParams }: Props) {
  const raw = await rawQuery(searchParams);
  return <SearchForm key={raw} id="games-q" tone="page" defaultValue={raw} autoFocus={parseQuery(raw).kind === "blank"} />;
}

export default function GamesPage({ searchParams }: Props) {
  return (
    <div className="find">
      <div className="page-width">
        <div className="relative z-10 w-full max-w-2xl space-y-4">
          <h1 className="display text-3xl sm:text-4xl">Search games</h1>
          <Suspense fallback={<SearchForm id="games-q" tone="page" />}>
            <Search searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<SearchSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
