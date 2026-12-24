import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCurrentUser, type User } from "@/lib/api";
import { firstParam } from "@/lib/params";
import { getFeed, getSpotlight, getUserLogs } from "@/lib/social";
import { seeAllLinks, stageEntries } from "@/lib/stage";
import { Feed } from "./_home/feed";
import { Stage } from "./_home/stage";
import { StageSkeleton } from "./_home/stage-skeleton";
import { Welcome } from "./_home/welcome";

type SearchParams = Promise<{ cursor?: string | string[] }>;

export const metadata: Metadata = { title: "gamelog · your friends’ game diary" };

async function Diary({ user, cursor }: { user: User; cursor: string | undefined }) {
  await connection();
  const [spotlight, feed, playing, backlog, olderPage] = await Promise.all([
    getSpotlight(),
    getFeed(),
    getUserLogs(user.username, { status: "playing" }),
    getUserLogs(user.username, { status: "backlog" }),
    cursor ? getFeed(cursor) : null,
  ]);
  const now = new Date();
  const lanes = {
    friends: stageEntries(spotlight.items, { now, own: false }),
    playing: stageEntries(playing.items, { now, own: true, friendLogs: feed.items }),
    backlog: stageEntries(backlog.items, { now, own: true, friendLogs: feed.items }),
  };
  const hasLatest = feed.items.length > 0;
  const seeAll = seeAllLinks(user.username, { playing: playing.nextCursor, backlog: backlog.nextCursor });
  return (
    <>
      <Stage lanes={lanes} hasLatest={hasLatest} seeAll={seeAll} />
      {hasLatest && <Feed page={olderPage ?? feed} now={now} older={cursor !== undefined} />}
    </>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const [user, { cursor }] = await Promise.all([getCurrentUser(), searchParams]);
  return user ? <Diary user={user} cursor={firstParam(cursor) || undefined} /> : <Welcome />;
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<StageSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
