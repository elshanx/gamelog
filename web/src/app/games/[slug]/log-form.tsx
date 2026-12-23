"use client";

import { ChoiceGroup, type Choice } from "@/components/choice-group";
import { TextAreaField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { StatusMark } from "@/components/status-mark";
import { SubmitButton } from "@/components/submit-button";
import type { FormAction } from "@/lib/form-state";
import { isTopScore, LOG_STATUSES, RATING_OPTIONS } from "@/lib/log";
import type { Log } from "@/lib/social";
import { useFormAction } from "@/lib/use-form-action";
import { MAX_REVIEW_LENGTH } from "@/lib/validation";

const STATUS_CHOICES: Choice[] = LOG_STATUSES.map((status) => ({
  value: status,
  label: (
    <span className="capitalize">
      <StatusMark status={status} />
    </span>
  ),
}));

const RATING_CHOICES: Choice[] = [
  ...RATING_OPTIONS.map(({ value, label }) => ({ value: String(value), label, top: isTopScore(value) })),
  { value: "", label: "No score", wide: true },
];

type LogFormProps = { action: FormAction; log: Log | null };

export function LogForm({ action, log }: LogFormProps) {
  const { error, formAction, keptValue } = useFormAction(action);
  return (
    <form action={formAction} className="space-y-4">
      <ChoiceGroup
        legend="Status"
        name="status"
        choices={STATUS_CHOICES}
        defaultValue={keptValue("status", log?.status ?? "played")}
        columns="grid-cols-3"
      />
      <ChoiceGroup
        legend="Rating (out of 5)"
        name="rating"
        choices={RATING_CHOICES}
        defaultValue={keptValue("rating", String(log?.rating ?? ""))}
        columns="grid-cols-6"
      />
      <TextAreaField
        label="Review"
        name="review"
        defaultValue={keptValue("review", log?.review)}
        maxLength={MAX_REVIEW_LENGTH}
        rows={4}
      />
      <FormError message={error} />
      <SubmitButton pendingLabel="Saving">{log ? "Update log" : "Save log"}</SubmitButton>
    </form>
  );
}
