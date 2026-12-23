import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { LogEntry } from "@/components/log-entry";
import type { Log, Page } from "@/lib/social";

type LogListProps = {
  page: Page<Log>;
  olderHref: string | null;
  emptyMessage: string;
  showUser: boolean;
  showGame: boolean;
  canLike: boolean;
};

export function LogList({ page, olderHref, emptyMessage, ...entryProps }: LogListProps) {
  if (page.items.length === 0) return <p className="py-4 text-ink-muted">{emptyMessage}</p>;
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-rule border-b border-rule">
        {page.items.map((log, index) => (
          <li key={log.id} className="relative isolate before:absolute before:-inset-x-2 before:inset-y-0 before:-z-10 hover:before:bg-tint">
            <LogEntry log={log} eagerCover={index === 0} {...entryProps} />
          </li>
        ))}
      </ul>
      {olderHref && (
        <Link href={olderHref} className={buttonClass("secondary")}>
          Older
        </Link>
      )}
    </div>
  );
}
