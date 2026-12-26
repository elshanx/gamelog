import type { Metadata } from "next";
import { Suspense } from "react";
import { RowSkeleton } from "@/components/row-skeletons";
import { getCurrentUser } from "@/lib/api";
import { firstParam } from "@/lib/params";
import { Feed } from "./feed";
import { SignedOut } from "./signed-out";

type SearchParams = Promise<{ cursor?: string | string[] }>;

export const metadata: Metadata = {
  title: "Activity",
  description: "The latest games your friends have played, are playing and want to play.",
};

async function Activity({ searchParams }: { searchParams: SearchParams }) {
  const [user, { cursor }] = await Promise.all([getCurrentUser(), searchParams]);
  return user ? <Feed cursor={firstParam(cursor) || undefined} /> : <SignedOut />;
}

export default function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="page-width pb-10">
      <div className="max-w-[45rem]">
        <h1 className="border-b border-rule pt-5 pb-2 text-[0.9375rem] font-bold">Friends activity</h1>
        <Suspense fallback={<RowSkeleton />}>
          <Activity searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
