import { LogEntry, type LogEntryProps } from "@/components/log-entry";
import type { Log } from "@/lib/social";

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
