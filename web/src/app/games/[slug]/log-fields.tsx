import type { ChangeEvent } from "react";
import { buttonClass, fieldClass } from "@/components/class-names";
import { MAX_REVIEW_LENGTH } from "@/lib/validation";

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
        dir="auto"
        rows={3}
        maxLength={MAX_REVIEW_LENGTH}
        placeholder="Add a review (optional)"
        value={value}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        className={`${fieldClass} block max-h-80 resize-y py-2 field-sizing-content min-h-18! wrap-anywhere`}
      />
      {value.length > COUNT_FROM && (
        <p className="text-xs text-mute tabular-nums">{MAX_REVIEW_LENGTH - value.length} characters left</p>
      )}
    </div>
  );
}

type SaveButtonProps = { pending: boolean; saved: boolean; existing: boolean; ready: boolean };

export function SaveButton({ pending, saved, existing, ready }: SaveButtonProps) {
  const idle = existing ? "Update log" : "Save log";
  const label = pending ? "Saving" : saved ? "Saved" : idle;
  return (
    <button type="submit" disabled={!ready} aria-disabled={pending} className={`${buttonClass("primary")} w-full`}>
      {label}
    </button>
  );
}
