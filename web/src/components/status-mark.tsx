import type { LogStatus } from "@/lib/log";

const MARKS: Record<LogStatus, string> = {
  played: "M2.5 8.5 6 12l7.5-8",
  playing: "M5 3v10l8-5z",
  backlog: "M3 3.5h10M3 8h10M3 12.5h10",
};

export function StatusMark({ status }: { status: LogStatus }) {
  return (
    <span className="whitespace-nowrap">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="mr-1 inline size-3.5 align-[-0.125em]" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d={MARKS[status]} />
      </svg>
      {status}
    </span>
  );
}
