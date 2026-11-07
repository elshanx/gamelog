"use client";

import { useActionState } from "react";
import type { FormAction } from "@/lib/form-state";
import { LOG_STATUSES, RATING_OPTIONS } from "@/lib/log";
import type { Log } from "@/lib/social";
import { MAX_REVIEW_LENGTH } from "@/lib/validation";

type LogFormProps = { action: FormAction; log: Log | null };

export function LogForm({ action, log }: LogFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="space-y-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={log?.status}>
          {LOG_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="rating">Rating (stars)</label>
        <select id="rating" name="rating" defaultValue={log?.rating ?? ""}>
          <option value="">No rating</option>
          {RATING_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="review">Review</label>
        <textarea
          id="review"
          name="review"
          defaultValue={log?.review}
          maxLength={MAX_REVIEW_LENGTH}
          rows={4}
          className="border"
        />
      </div>
      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        {log ? "Update log" : "Save log"}
      </button>
    </form>
  );
}
