import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LogList } from "@/components/log-list";
import { Section } from "@/components/section";
import { EntrySkeletons } from "@/components/skeleton";
import { getCurrentUser } from "@/lib/api";
import { isLogStatus } from "@/lib/log";
import { firstParam, withQuery } from "@/lib/params";
import { getProfile, getUserLogs } from "@/lib/social";
import { ProfileHeader } from "./profile-header";
import { StatusTabs } from "./status-tabs";

type Params = Promise<{ username: string }>;
type SearchParams = Promise<{ status?: string | string[]; cursor?: string | string[] }>;

async function ProfileDetails({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const [viewer, profile] = await Promise.all([getCurrentUser(), getProfile(username)]);
  if (!profile) notFound();

  const statusParam = firstParam(query.status);
  const status = isLogStatus(statusParam) ? statusParam : undefined;
  const logs = await getUserLogs(username, { status, cursor: firstParam(query.cursor) });

  const basePath = `/u/${encodeURIComponent(profile.user.username)}`;
  return (
    <div className="page-frame max-w-3xl space-y-8">
      <ProfileHeader profile={profile} canFollow={viewer !== null && viewer.id !== profile.user.id} />
      <Section title="Diary">
        <StatusTabs basePath={basePath} status={status} />
        <LogList
          page={logs}
          olderHref={logs.nextCursor && withQuery(basePath, { status, cursor: logs.nextCursor })}
          emptyMessage="No logs yet."
          showUser={false}
          showGame
          canLike={viewer !== null && viewer.id !== profile.user.id}
        />
      </Section>
    </div>
  );
}

export default function ProfilePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<EntrySkeletons />}>
      <ProfileDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}
