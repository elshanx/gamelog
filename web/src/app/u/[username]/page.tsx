import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LogList } from "@/components/log-list";
import { getCurrentUser } from "@/lib/api";
import { isLogStatus, LOG_STATUSES } from "@/lib/log";
import { firstParam, withQuery } from "@/lib/params";
import { getProfile, getUserLogs } from "@/lib/social";
import { followAction } from "./actions";

type Params = Promise<{ username: string }>;
type SearchParams = Promise<{ status?: string | string[]; cursor?: string | string[] }>;

async function ProfileDetails({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const [viewer, profile] = await Promise.all([getCurrentUser(), getProfile(username)]);
  if (!profile) notFound();

  const statusParam = firstParam(query.status);
  const status = isLogStatus(statusParam) ? statusParam : undefined;
  const logs = await getUserLogs(username, { status, cursor: firstParam(query.cursor) });

  const { user, followerCount, followingCount, logCount, viewerFollows } = profile;
  const basePath = `/u/${encodeURIComponent(user.username)}`;
  return (
    <>
      <header className="space-y-2">
        <h1>{user.displayName}</h1>
        <p>@{user.username}</p>
        {user.bio && <p>{user.bio}</p>}
        <dl className="flex gap-4">
          <div>
            <dt>Logs</dt>
            <dd>{logCount}</dd>
          </div>
          <div>
            <dt>Followers</dt>
            <dd>{followerCount}</dd>
          </div>
          <div>
            <dt>Following</dt>
            <dd>{followingCount}</dd>
          </div>
        </dl>
        {viewer && viewer.id !== user.id && (
          <form action={followAction.bind(null, user.username, !viewerFollows)}>
            <button type="submit" aria-pressed={viewerFollows}>
              Follow
            </button>
          </form>
        )}
      </header>
      <section className="space-y-4">
        <h2>Diary</h2>
        <nav aria-label="Filter by status" className="flex gap-4">
          {[undefined, ...LOG_STATUSES].map((filter) => (
            <Link
              key={filter ?? "all"}
              href={withQuery(basePath, { status: filter })}
              aria-current={filter === status ? "page" : undefined}
            >
              {filter ?? "all"}
            </Link>
          ))}
        </nav>
        <LogList
          page={logs}
          olderHref={logs.nextCursor && withQuery(basePath, { status, cursor: logs.nextCursor })}
          emptyMessage="No logs yet."
          showUser={false}
          showGame
          canLike={viewer !== null}
        />
      </section>
    </>
  );
}

export default function ProfilePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <main className="space-y-6 p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <ProfileDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
