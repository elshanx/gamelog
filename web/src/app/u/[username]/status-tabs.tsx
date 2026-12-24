import Link from "next/link";
import { LOG_STATUSES, type LogStatus } from "@/lib/log";
import { withQuery } from "@/lib/params";

export function StatusTabs({ basePath, status }: { basePath: string; status: LogStatus | undefined }) {
  return (
    <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
      {[undefined, ...LOG_STATUSES].map((filter) => (
        <Link
          key={filter ?? "all"}
          href={withQuery(basePath, { status: filter })}
          aria-current={filter === status ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-mute capitalize hover:bg-tint hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-deep"
        >
          {filter ?? "all"}
        </Link>
      ))}
    </nav>
  );
}
