import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LogList } from "@/components/log-list";
import { PageTitle } from "@/components/page-title";
import { Section } from "@/components/section";
import { getCurrentUser } from "@/lib/api";
import { getGame } from "@/lib/games";
import { firstParam, withQuery } from "@/lib/params";
import { getGameLogs } from "@/lib/social";
import { GameFacts } from "./game-facts";
import { GameSkeleton } from "./game-skeleton";
import { LogPanel } from "./log-panel";
import { ScoreStrip } from "./score-strip";
import { Summary } from "./summary";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ cursor?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  return { title: game?.name };
}

async function GameDetails({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [game, viewer] = await Promise.all([getGame(slug), getCurrentUser()]);
  if (!game) notFound();

  const cursor = firstParam(query.cursor);
  const logs = await getGameLogs(slug, cursor);
  const gamePath = `/games/${encodeURIComponent(slug)}`;
  return (
    <article className="grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)_20.5rem] lg:grid-rows-[auto_1fr]">
      <header className="space-y-4 lg:col-start-2 lg:row-start-1">
        <PageTitle>{game.name}</PageTitle>
        <ScoreStrip logs={cursor ? [] : logs.items} stats={game.stats} />
      </header>
      <div className="w-full max-w-md lg:col-start-3 lg:row-span-2 lg:row-start-1">
        <LogPanel slug={slug} log={game.viewerLog} signedIn={viewer !== null} />
      </div>
      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <GameFacts game={game} />
      </div>
      <div className="space-y-8 lg:col-start-2 lg:row-start-2">
        {game.summary && <Summary text={game.summary} />}
        <Section title="Reviews and ratings">
          <LogList
            page={logs}
            olderHref={logs.nextCursor && withQuery(gamePath, { cursor: logs.nextCursor })}
            emptyMessage="No logs yet."
            showUser
            showGame={false}
            canLike={viewer !== null}
          />
        </Section>
      </div>
    </article>
  );
}

export default function GamePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}
