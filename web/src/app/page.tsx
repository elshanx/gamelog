import Link from "next/link";
import { Suspense } from "react";
import { LogList } from "@/components/log-list";
import { getCurrentUser } from "@/lib/api";
import { firstParam, withQuery } from "@/lib/params";
import { getFeed } from "@/lib/social";

type SearchParams = Promise<{ cursor?: string | string[] }>;

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const [user, { cursor }] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) {
    return (
      <p>
        Keep a diary of the games you play. <Link href="/games">Browse games</Link> or{" "}
        <Link href="/signup">sign up</Link>.
      </p>
    );
  }

  const page = await getFeed(firstParam(cursor));
  return (
    <section className="space-y-4">
      <h2>Feed</h2>
      <LogList
        page={page}
        olderHref={page.nextCursor && withQuery("/", { cursor: page.nextCursor })}
        emptyMessage="Nothing here yet. Follow people or log a game."
        showUser
        showGame
        canLike
      />
    </section>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="space-y-6 p-6">
      <h1>gamelog</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
