import Link from "next/link";
import { HeartIcon } from "@/components/heart-icon";
import { RemoveLog } from "@/components/remove-log";
import { heartFills, LOG_STATUSES, STATUS_LABEL } from "@/lib/log";
import type { QuickLogChange, QuickLogResult } from "@/lib/quick-log";

type QuickLogPanelProps = {
  name: string;
  href: string;
  result: QuickLogResult;
  pending: boolean;
  onChange: (change: QuickLogChange) => void;
  onRemove: () => void;
};

const HEART_VALUES = [2, 4, 6, 8, 10];

const HEART_FILL: Record<number, string> = { 1: "fill-accent stroke-accent", 0.5: "fill-accent/50 stroke-accent", 0: "fill-transparent stroke-mute" };

export function QuickLogPanel({ name, href, result, pending, onChange, onRemove }: QuickLogPanelProps) {
  const { log, error, saved } = result;
  const fills = heartFills(log?.rating ?? 0);
  const done = log ? "Saved" : "Removed from your library";
  const note = pending ? "Working…" : (error ?? (saved ? done : log?.hasReview ? "Your review is kept." : ""));
  return (
    <>
      <p className="mb-2 truncate font-semibold">{name}</p>
      <div role="group" aria-label="Status" className="grid grid-cols-3 overflow-hidden rounded-field ring-1 ring-rule">
        {LOG_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={log?.status === status}
            onClick={() => onChange({ status })}
            className="min-h-11 cursor-pointer hover:bg-tint aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-deep pointer-fine:min-h-9"
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Hearts" className="mt-2 flex justify-between">
        {HEART_VALUES.map((value, position) => (
          <button
            key={value}
            type="button"
            aria-label={`${value / 2} of 5 hearts`}
            aria-pressed={log?.rating === value}
            onClick={() => onChange({ rating: value })}
            className="flex size-11 cursor-pointer items-center justify-center rounded-field hover:bg-tint"
          >
            <HeartIcon className={`w-6 ${HEART_FILL[fills[position]]}`} />
          </button>
        ))}
      </div>
      <p role="status" className="min-h-5 text-xs text-mute">
        {note}
      </p>
      <Link href={href} className="link inline-flex min-h-11 items-center pointer-fine:min-h-7">
        {log?.hasReview ? "Edit review" : "Write a review"}
      </Link>
      {log && <RemoveLog hasReview={log.hasReview} pending={pending} onRemove={onRemove} />}
    </>
  );
}
