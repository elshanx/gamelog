import Link from "next/link";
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
  if (page.items.length === 0) return <p>{emptyMessage}</p>;
  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {page.items.map((log) => (
          <li key={log.id}>
            <LogEntry log={log} {...entryProps} />
          </li>
        ))}
      </ul>
      {olderHref && <Link href={olderHref}>Older</Link>}
    </div>
  );
}
