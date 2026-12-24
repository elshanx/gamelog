import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { ClampedText } from "@/components/clamped-text";
import { SourceBackdrop } from "@/components/source-backdrop";
import { ThemeStyle } from "@/components/theme-style";
import { getCurrentUser } from "@/lib/api";
import { backdropFor } from "@/lib/backdrop-image";
import { getGame } from "@/lib/games";
import { firstParam } from "@/lib/params";
import { getGameLogs, type LogPage } from "@/lib/social";
import { BoxBack } from "./box-back";
import { CaseStage } from "./case-stage";
import { Community } from "./community";
import { GameHead } from "./game-head";
import { boxQuotes, gameMetadata } from "./game-info";
import { GameSkeleton } from "./game-skeleton";
import { LogPanel } from "./log-panel";
import { Reviews } from "./reviews";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ cursor?: string | string[] }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const game = await getGame((await params).slug);
  return game ? gameMetadata(game) : { title: "Page not found" };
}

async function loadReviews(slug: string, cursor?: string): Promise<LogPage | null> {
  try {
    return await getGameLogs(slug, cursor);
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
  const [page, latest] = await Promise.all([loadReviews(slug, cursor), cursor ? loadReviews(slug) : null]);
  const recent = (cursor ? latest : page)?.items ?? [];
  const { name, coverUrl, theme, summary, stats } = game;
  return (
    <>
      <ThemeStyle theme={theme} />
      <SourceBackdrop source={backdropFor(game)} />
      <div className="game-top gutter">
        <GameHead game={game} />
        <div className="game-stage">
          <LogPanel game={game} viewer={viewer} />
          <CaseStage
            game={{ name, coverUrl, theme }}
            back={<BoxBack game={game} quotes={boxQuotes(recent, viewer?.id)} />}
          />
        </div>
        <Community stats={stats} logs={recent} />
      </div>
      <div className="feed [content-visibility:visible]">
        <div className="gutter max-w-[60rem] space-y-12">
          {summary && (
            <section aria-labelledby="about-title" className="max-w-[65ch]">
              <h2 id="about-title" className="display mb-3 text-2xl">
                About
              </h2>
              <ClampedText text={summary} clamp="line-clamp-4" />
            </section>
          )}
          <Reviews slug={slug} page={page} older={cursor !== undefined} viewerId={viewer?.id} />
        </div>
      </div>
    </>
  );
}

export default function GamePage(props: Props) {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameScreen {...props} />
    </Suspense>
  );
}
