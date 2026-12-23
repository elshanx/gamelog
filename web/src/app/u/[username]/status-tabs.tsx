import Link from "next/link";
import { LOG_STATUSES, type LogStatus } from "@/lib/log";
import { withQuery } from "@/lib/params";

export function StatusTabs({ basePath, status }: { basePath: string; status: LogStatus | undefined }) {
  return (
    <nav aria-label="Filter by status" className="flex flex-wrap border-b border-rule">
      {[undefined, ...LOG_STATUSES].map((filter) => (
        <Link
          key={filter ?? "all"}
          href={withQuery(basePath, { status: filter })}
          aria-current={filter === status ? "page" : undefined}
          className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 capitalize hover:bg-tint aria-[current=page]:border-blue aria-[current=page]:bg-tint aria-[current=page]:font-semibold"
        >
          {filter ?? "all"}
        </Link>
      ))}
    </nav>
  );
}
