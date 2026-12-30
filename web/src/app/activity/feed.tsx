import Link from "next/link";
import { connection } from "next/server";
import { buttonVariants } from "@/components/ui/button";
import { FeedEmpty } from "@/components/feed-empty";
import { LoadError } from "@/components/load-error";
import { LogRows } from "@/components/log-list";
import { groupByDay } from "@/lib/feed";
import { withQuery } from "@/lib/params";
import { loadFeed } from "@/lib/social";

export async function Feed({ cursor }: { cursor: string | undefined }) {
  await connection();
  const page = await loadFeed(cursor);
  if (page === null) return <LoadError what="friends activity" />;
  if (page.items.length === 0 && !cursor) return <FeedEmpty />;
  return (
    <>
      {groupByDay(page.items, new Date()).map(({ day, logs }, index) => (
        <section key={logs[0].id} aria-label={day}>
          <h2 className="pt-4 text-xs font-semibold text-mute">{day}</h2>
          <LogRows logs={logs} showUser canLike feed eagerFirst={index === 0} returnTo="/activity" />
        </section>
      ))}
      {page.items.length === 0 && <p className="py-4 text-mute">No older logs.</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {cursor && (
          <Link href="/activity" className={buttonVariants({ variant: "secondary" })}>
            Newest
          </Link>
        )}
        {page.nextCursor && (
          <Link href={withQuery("/activity", { cursor: page.nextCursor })} className={buttonVariants({ variant: "secondary" })}>
            Older
          </Link>
        )}
      </div>
    </>
  );
}
