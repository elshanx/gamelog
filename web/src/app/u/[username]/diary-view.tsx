import Link from "next/link";
import { connection } from "next/server";
import { buttonClass } from "@/components/class-names";
import { LogRows } from "@/components/log-list";
import type { LogStatus } from "@/lib/log";
import { getUserLogs } from "@/lib/social";
import { groupByDay } from "@/lib/feed";
import { diaryHref } from "./profile-info";
import { StatusTabs } from "./status-tabs";

type DiaryViewProps = { username: string; status: LogStatus | undefined; cursor: string | undefined; canLike: boolean; own: boolean };

const EMPTY: Record<LogStatus | "all", string> = {
  all: "No logs yet.",
  played: "Nothing finished yet.",
  playing: "Nothing in play.",
  backlog: "Nothing in the backlog.",
};

export async function DiaryView({ username, status, cursor, canLike, own }: DiaryViewProps) {
  await connection();
  const { items, nextCursor } = await getUserLogs(username, { status, cursor });
  const days = groupByDay(items, new Date());
  return (
    <section id="diary" aria-label="Diary" className="mx-auto max-w-[61rem] scroll-mt-4 px-4 sm:px-7">
      <StatusTabs username={username} status={status} />
      {days.map(({ day, logs }, index) => (
        <div key={logs[0].id} className="mt-9">
          <h2 className="font-bold text-soft">{day}</h2>
          <LogRows logs={logs} showUser={false} canLike={canLike} editable={own} eagerFirst={index === 0} />
        </div>
      ))}
      {items.length === 0 && <p className="mt-9 text-mute">{cursor ? "No older logs." : EMPTY[status ?? "all"]}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {cursor && (
          <Link href={diaryHref(username, status)} className={buttonClass("secondary")}>
            Newest
          </Link>
        )}
        {nextCursor && (
          <Link href={diaryHref(username, status, nextCursor)} className={buttonClass("secondary")}>
            Older
          </Link>
        )}
      </div>
    </section>
  );
}
