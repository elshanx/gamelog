import type { Metadata } from "next";
import { Suspense } from "react";
import { RowSkeleton } from "@/components/row-skeletons";
import { getCurrentUser } from "@/lib/api";
import { firstParam } from "@/lib/params";
import { Feed } from "./feed";
import { FriendsGames } from "./friends-games";
import type { FeedScope } from "@/lib/social";
import { COLUMN_HEADING } from "./heading";
import { ScopeTabs } from "./scope-tabs";
import { SignedOut } from "./signed-out";

type SearchParams = Promise<{ tab?: string | string[]; cursor?: string | string[] }>;

export const metadata: Metadata = {
  title: "Activity",
  description: "The latest games players and your friends have played, are playing and want to play.",
};

async function Activity({ searchParams }: { searchParams: SearchParams }) {
  const [user, { tab, cursor }] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) return <SignedOut />;
  const scope: FeedScope = firstParam(tab) === "friends" ? "friends" : "everyone";
  return (
    <>
      <ScopeTabs current={scope} />
      <Feed scope={scope} cursor={firstParam(cursor) || undefined} viewer={user.username} />
    </>
  );
}

export default function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="page-width grid content-start gap-x-10 pb-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
      <h1 className={COLUMN_HEADING}>Activity</h1>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Suspense fallback={null}>
          <FriendsGames />
        </Suspense>
      </div>
      <div className="min-w-0 lg:col-start-1">
        <Suspense fallback={<RowSkeleton />}>
          <Activity searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
