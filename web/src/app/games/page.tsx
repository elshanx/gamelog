import type { Metadata } from "next";
import { Suspense } from "react";
import { TileSkeleton } from "@/components/row-skeletons";
import { getCurrentUser } from "@/lib/api";
import { truncate } from "@/lib/format";
import { firstParam, withQuery } from "@/lib/params";
import { BROWSE, parseBrowse, parseCatalogPage } from "./browse";
import { Listing } from "./listing";
import { parseQuery } from "./query";
import { Results } from "./results";
import { Tabs } from "./tabs";

type SearchParams = Promise<{ q?: string | string[]; list?: string | string[]; page?: string | string[] }>;

type Props = { searchParams: SearchParams };

async function readParams(searchParams: SearchParams) {
  const { q, list, page } = await searchParams;
  return { query: parseQuery(firstParam(q)), tab: parseBrowse(firstParam(list)), page: parseCatalogPage(firstParam(page)) };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { query, tab } = await readParams(searchParams);
  if (query.kind !== "ok") return { title: BROWSE[tab].title, description: BROWSE[tab].description };
  const text = truncate(query.text, 40);
  return { title: `Search: ${text}`, description: `Games matching ${text}.`, robots: { index: false } };
}

async function Games({ searchParams }: Props) {
  const [{ query, tab, page }, user] = await Promise.all([readParams(searchParams), getCurrentUser()]);
  const signedIn = user !== null;
  if (query.kind === "blank") {
    return (
      <>
        <Tabs current={tab} />
        <Suspense key={`${tab}:${page}`} fallback={<TileSkeleton />}>
          <Listing tab={tab} page={page} viewer={{ signedIn, returnTo: BROWSE[tab].href }} />
        </Suspense>
      </>
    );
  }
  const returnTo = query.kind === "ok" ? withQuery("/games", { q: query.text }) : "/games";
  return (
    <>
      <Tabs current={null} />
      <Suspense key={returnTo} fallback={<TileSkeleton />}>
        <Results query={query} viewer={{ signedIn, returnTo }} />
      </Suspense>
    </>
  );
}

export default function GamesPage({ searchParams }: Props) {
  return (
    <div className="page-width pb-10">
      <h1 className="sr-only">Games</h1>
      <Suspense fallback={<TileSkeleton />}>
        <Games searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
