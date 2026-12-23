import Link from "next/link";
import { Suspense } from "react";
import { buttonClass } from "@/components/class-names";
import { LogList } from "@/components/log-list";
import { PageTitle } from "@/components/page-title";
import { EntrySkeletons } from "@/components/skeleton";
import { getCurrentUser } from "@/lib/api";
import { firstParam, withQuery } from "@/lib/params";
import { getFeed } from "@/lib/social";

type SearchParams = Promise<{ cursor?: string | string[] }>;

function Welcome() {
  return (
    <div className="max-w-2xl space-y-6 py-8">
      <PageTitle>Log the games you play, score and review them, and see what the people you follow are playing.</PageTitle>
      <div className="flex flex-wrap gap-3">
        <Link href="/signup" className={buttonClass("primary")}>
          Sign up
        </Link>
        <Link href="/login" className={buttonClass("secondary")}>
          Log in
        </Link>
      </div>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const [user, { cursor }] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) return <Welcome />;

  const page = await getFeed(firstParam(cursor));
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle>Feed</PageTitle>
      <div className="border-t-2 border-ink">
        <LogList
          page={page}
          olderHref={page.nextCursor && withQuery("/", { cursor: page.nextCursor })}
          emptyMessage="Nothing here yet. Follow people or log a game."
          showUser
          showGame
          canLike
        />
      </div>
    </div>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<EntrySkeletons />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
