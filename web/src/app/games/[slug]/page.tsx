import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { LogList } from "@/components/log-list";
import { Stars } from "@/components/stars";
import { getCurrentUser } from "@/lib/api";
import { getGame } from "@/lib/games";
import { formatStars } from "@/lib/log";
import { firstParam, withQuery } from "@/lib/params";
import { getGameLogs } from "@/lib/social";
import { removeLogAction, saveLogAction } from "./actions";
import { LogForm } from "./log-form";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ cursor?: string | string[] }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  return { title: game?.name };
}

async function GameDetails({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ slug }, { cursor }] = await Promise.all([params, searchParams]);
  const [game, viewer] = await Promise.all([getGame(slug), getCurrentUser()]);
  if (!game) notFound();

  const logs = await getGameLogs(slug, firstParam(cursor));
  const { name, coverUrl, releaseDate, genres, platforms, summary, stats, viewerLog } = game;
  const gamePath = `/games/${encodeURIComponent(slug)}`;
  return (
    <>
      <article className="space-y-4">
        <h1>{name}</h1>
        {coverUrl && <Image src={coverUrl} alt={`${name} cover`} width={264} height={374} priority />}
        <dl className="space-y-2">
          {releaseDate && (
            <div>
              <dt>Release date</dt>
              <dd>
                <time dateTime={releaseDate}>{releaseDate}</time>
              </dd>
            </div>
          )}
          {genres.length > 0 && (
            <div>
              <dt>Genres</dt>
              <dd>{genres.join(", ")}</dd>
            </div>
          )}
          {platforms.length > 0 && (
            <div>
              <dt>Platforms</dt>
              <dd>{platforms.join(", ")}</dd>
            </div>
          )}
        </dl>
        {summary && <p>{summary}</p>}
        <p>
          {stats.averageRating === null ? (
            "No ratings yet"
          ) : (
            <>
              Average rating: <Stars rating={stats.averageRating} /> {formatStars(stats.averageRating)} (
              {stats.ratingCount} ratings)
            </>
          )}
          {" · "}
          {stats.logCount} logs
        </p>
      </article>
      <section className="space-y-4">
        <h2>Your log</h2>
        {viewer ? (
          <>
            <LogForm key={viewerLog?.updatedAt} action={saveLogAction.bind(null, slug)} log={viewerLog} />
            {viewerLog && (
              <form action={removeLogAction.bind(null, slug)}>
                <button type="submit">Remove log</button>
              </form>
            )}
          </>
        ) : (
          <Link href="/login">Log in to log this game</Link>
        )}
      </section>
      <section className="space-y-4">
        <h2>Reviews and ratings</h2>
        <LogList
          page={logs}
          olderHref={logs.nextCursor && withQuery(gamePath, { cursor: logs.nextCursor })}
          emptyMessage="No logs yet."
          showUser
          showGame={false}
          canLike={viewer !== null}
        />
      </section>
    </>
  );
}

export default function GamePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <main className="space-y-8 p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <GameDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
