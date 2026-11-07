import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getGame } from "@/lib/games";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  return { title: game?.name };
}

async function GameDetails({ params }: { params: Params }) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();

  const { name, coverUrl, releaseDate, genres, platforms, summary } = game;
  return (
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
    </article>
  );
}

export default function GamePage({ params }: { params: Params }) {
  return (
    <main className="p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <GameDetails params={params} />
      </Suspense>
    </main>
  );
}
