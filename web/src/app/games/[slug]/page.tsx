import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { ClampedText } from "@/components/clamped-text";
import { GameCover } from "@/components/game-cover";
import { getCurrentUser } from "@/lib/api";
import { getGame } from "@/lib/games";
import { firstParam } from "@/lib/params";
import { getGameLogs, type LogPage } from "@/lib/social";
import { Banner } from "./banner";
import { FriendRatings } from "./friend-ratings";
import { GameHead } from "./game-head";
import { gameMetadata } from "./game-info";
import { GameSkeleton } from "./game-skeleton";
import { LogPanel } from "./log-panel";
import { Ratings } from "./ratings";
import { Reviews } from "./reviews";
import { SimilarGames } from "./similar-games";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ cursor?: string | string[] }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const game = await getGame((await params).slug);
  return game ? gameMetadata(game) : { title: "Page not found" };
}

async function loadLogs(slug: string, options: { cursor?: string; following?: boolean }): Promise<LogPage | null> {
  try {
    return await getGameLogs(slug, options);
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

async function GameScreen({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [game, viewer] = await Promise.all([getGame(slug), getCurrentUser()]);
  if (!game) notFound();

  const cursor = firstParam(query.cursor);
  const [page, friends] = await Promise.all([
    loadLogs(slug, { cursor }),
    viewer ? loadLogs(slug, { following: true }) : null,
  ]);
  const { name, coverUrl, artworkUrl, summary, stats } = game;
  return (
    <div className="page-width pb-12">
      {artworkUrl && <Banner src={artworkUrl} />}
      <div
        className={`relative grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-4 gap-y-4 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-x-8 ${artworkUrl ? "mt-3 md:-mt-22" : "mt-6"}`}
      >
        <div className="contents md:block">
          <GameCover name={name} coverUrl={coverUrl} sizes="15rem" className="col-start-1 row-start-1 block w-full" eager />
          <div className="col-span-2 row-start-2 md:mt-3">
            <LogPanel game={game} viewer={viewer} />
          </div>
        </div>
        <div className="contents md:block">
          <div className="col-start-2 row-start-1 self-end">
            <GameHead game={game} />
          </div>
          <div className="col-span-2 row-start-3 min-w-0">
            {summary && (
              <section aria-label="About" className="mt-2 max-w-[70ch] text-soft md:mt-4">
                <ClampedText text={summary} clamp="line-clamp-4" collapsible={false} />
              </section>
            )}
            <Ratings stats={stats} />
            <FriendRatings logs={friends?.items ?? []} />
            <Suspense fallback={null}>
              <SimilarGames slug={game.slug} signedIn={Boolean(viewer)} />
            </Suspense>
            <Reviews slug={slug} page={page} older={cursor !== undefined} viewerId={viewer?.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GamePage(props: Props) {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameScreen {...props} />
    </Suspense>
  );
}
