import Link from "next/link";
import { connection } from "next/server";
import { buttonVariants } from "@/components/ui/button";
import { LogRows } from "@/components/log-list";
import { groupByDay } from "@/lib/feed";
import { profilePath } from "@/lib/params";
import { getUserLogs } from "@/lib/social";
import { profileHref } from "./profile-info";

type DiaryViewProps = { username: string; cursor: string | undefined; canLike: boolean; own: boolean };

export async function DiaryView({ username, cursor, canLike, own }: DiaryViewProps) {
  await connection();
  const { items, nextCursor } = await getUserLogs(username, { cursor });
  const days = groupByDay(items, new Date());
  return (
    <section aria-label="Diary" className="max-w-[50rem]">
      {days.map(({ day, logs }, index) => (
        <div key={logs[0].id} className="mt-5">
          <h2 className="border-b border-rule pb-1.5 text-[0.9375rem] font-bold">{day}</h2>
          <LogRows
            logs={logs}
            showUser={false}
            canLike={canLike}
            editable={own}
            returnTo={profilePath(username)}
            eagerFirst={index === 0}
          />
        </div>
      ))}
      {items.length === 0 && <p className="py-6 text-mute">{cursor ? "No older logs." : "No logs yet."}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {cursor && (
          <Link href={profileHref(username, { tab: "diary", cursor: undefined })} className={buttonVariants({ variant: "secondary" })}>
            Newest
          </Link>
        )}
        {nextCursor && (
          <Link href={profileHref(username, { tab: "diary", cursor: nextCursor })} className={buttonVariants({ variant: "secondary" })}>
            Older
          </Link>
        )}
      </div>
    </section>
  );
}
