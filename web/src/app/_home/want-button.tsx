"use client";

import { wantGameAction } from "@/app/quick-log-actions";
import { buttonClass } from "@/components/class-names";
import { ToneIcon } from "@/components/tone-icon";
import { useQuickLog } from "@/components/use-quick-log";
import { STATUS_LABEL, type LogStatus } from "@/lib/log";

export function WantButton({ slug, name, status }: { slug: string; name: string; status: LogStatus | undefined }) {
  const { result, pending, run } = useQuickLog();
  const done = status === "backlog" ? "In backlog" : status && STATUS_LABEL[status];
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span role="alert" className="text-xs text-danger">
        {result.error && <ToneIcon tone="danger" />}
        {result.error}
      </span>
      <button
        type="button"
        aria-label={done ? `${name}: ${done}` : `Want ${name}`}
        aria-disabled={pending || done !== undefined}
        onClick={() => !pending && !done && run(() => wantGameAction(slug, "/"))}
        className={`${buttonClass(done ? "quiet" : "secondary")} aria-disabled:cursor-default`}
      >
        {done ?? (pending ? "Saving" : "Want")}
      </button>
    </div>
  );
}
