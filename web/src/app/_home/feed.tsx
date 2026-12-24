import { LogRows } from "@/components/log-list";
import type { LogPage } from "@/lib/social";
import { groupByDay } from "@/lib/stage";
import { CursorLink } from "./cursor-link";

export function Feed({ page, now, older }: { page: LogPage; now: Date; older: boolean }) {
  return (
    <section id="latest" aria-labelledby="latest-title" className="feed">
      <div className="mx-auto max-w-[61rem] px-4 sm:px-7">
        <h2 id="latest-title" className="display text-3xl sm:text-[2.5rem]">
          {older ? "Older from friends" : "Latest from friends"}
        </h2>
        {groupByDay(page.items, now).map(({ day, logs }) => (
          <div key={logs[0].id} className="mt-9">
            <p className="font-bold text-soft">{day}</p>
            <LogRows logs={logs} showUser showGame canLike compact />
          </div>
        ))}
        {page.items.length === 0 && <p className="mt-6 text-mute">No older logs.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {older && <CursorLink cursor={null}>Newest</CursorLink>}
          {page.nextCursor && <CursorLink cursor={page.nextCursor}>Older</CursorLink>}
        </div>
      </div>
    </section>
  );
}
