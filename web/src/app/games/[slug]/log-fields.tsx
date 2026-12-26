import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_REVIEW_LENGTH } from "@/lib/validation";

const COUNT_FROM = MAX_REVIEW_LENGTH - 500;

export function ReviewField({ id, value, onChange }: { id: string; value: string; onChange: (review: string) => void }) {
  return (
    <div>
      <Label htmlFor={id} className="sr-only">
        Your review
      </Label>
      <Textarea
        id={id}
        name="review"
        dir="auto"
        rows={3}
        maxLength={MAX_REVIEW_LENGTH}
        placeholder="Add a review (optional)"
        value={value}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
        className="max-h-80 min-h-18 resize-y py-2 field-sizing-content wrap-anywhere pointer-fine:min-h-18"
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
    <Button type="submit" disabled={!ready} aria-disabled={pending} className="w-full">
      {label}
    </Button>
  );
}
