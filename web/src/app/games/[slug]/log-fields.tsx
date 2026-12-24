import type { ChangeEvent } from "react";
import { MAX_REVIEW_LENGTH } from "@/lib/validation";
import { Icon } from "./icons";

const COUNT_FROM = MAX_REVIEW_LENGTH - 500;

export function ReviewField({ id, value, onChange }: { id: string; value: string; onChange: (review: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Your review
      </label>
      <textarea
        id={id}
        name="review"
        rows={3}
        maxLength={MAX_REVIEW_LENGTH}
        placeholder="What stuck with you? (optional)"
        value={value}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        className="log-review"
      />
      {value.length > COUNT_FROM && (
        <p className="log-hint tabular-nums">{MAX_REVIEW_LENGTH - value.length} characters left</p>
      )}
    </div>
  );
}

type SaveButtonProps = { pending: boolean; saved: boolean; existing: boolean; ready: boolean };

export function SaveButton({ pending, saved, existing, ready }: SaveButtonProps) {
  const idle = existing ? "Update your log" : "Save to diary";
  const label = pending ? "Saving" : saved ? "Saved" : idle;
  return (
    <button type="submit" disabled={!ready} aria-disabled={pending} className="log-save" data-saved={saved || undefined}>
      <Icon name={saved ? "check" : "save"} />
      {label}
    </button>
  );
}
