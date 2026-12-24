import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { LogEntry, type LogEntryProps } from "@/components/log-entry";
import type { Log, LogPage } from "@/lib/social";

type RowProps = Omit<LogEntryProps, "log" | "eagerCover">;

export function LogRows({ logs, eagerFirst, ...entryProps }: RowProps & { logs: Log[]; eagerFirst?: boolean }) {
  return (
    <ul className="divide-y divide-rule">
      {logs.map((log, index) => (
        <li key={log.id}>
          <LogEntry log={log} eagerCover={eagerFirst && index === 0} {...entryProps} />
        </li>
      ))}
    </ul>
  );
}

type LogListProps = RowProps & { page: LogPage; olderHref: string | null; emptyMessage: string };

export function LogList({ page, olderHref, emptyMessage, ...entryProps }: LogListProps) {
  if (page.items.length === 0) return <p className="py-4 text-mute">{emptyMessage}</p>;
  return (
    <div className="space-y-4">
      <LogRows logs={page.items} eagerFirst {...entryProps} />
      {olderHref && (
        <Link href={olderHref} className={buttonClass("secondary")}>
          Older
        </Link>
      )}
    </div>
  );
}
