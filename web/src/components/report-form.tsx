"use client";

import { useId } from "react";
import { reportAction } from "@/app/moderation-actions";
import { TextAreaField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { CloseButton } from "@/components/modal";
import { SubmitButton } from "@/components/submit-button";
import { ToneIcon } from "@/components/tone-icon";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ReportTarget } from "@/lib/moderation";
import { keepFields, useFormAction } from "@/lib/use-form-action";
import { MAX_REPORT_DETAILS_LENGTH, REPORT_REASONS } from "@/lib/validation";

function ReasonPicker({ describedBy }: { describedBy: string }) {
  const labelId = useId();
  return (
    <RadioGroup name="reason" required aria-labelledby={labelId} aria-describedby={describedBy}>
      <span id={labelId} className="mb-1 font-semibold">
        Reason
      </span>
      {Object.entries(REPORT_REASONS).map(([value, label]) => (
        <Label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 font-normal pointer-fine:min-h-8">
          <RadioGroupItem value={value} />
          {label}
        </Label>
      ))}
    </RadioGroup>
  );
}

export function ReportForm({ target }: { target: ReportTarget }) {
  const { form, state, error, formAction, keptValue } = useFormAction(reportAction.bind(null, target));
  const errorId = useId();
  if (state.saved) {
    return (
      <>
        <p role="status" className="text-success">
          <ToneIcon tone="success" />
          Report sent. A moderator will look at it.
        </p>
        <div className="flex justify-end">
          <CloseButton>Close</CloseButton>
        </div>
      </>
    );
  }
  return (
    <form ref={form} action={formAction} onReset={keepFields} className="grid grid-cols-1 gap-3 text-ink">
      <ReasonPicker describedBy={errorId} />
      <TextAreaField label="Details (optional)" name="details" dir="auto" rows={3} maxLength={MAX_REPORT_DETAILS_LENGTH} defaultValue={keptValue("details")} />
      <FormError id={errorId} message={error} />
      <div className="flex flex-wrap justify-end gap-2">
        <CloseButton>Cancel</CloseButton>
        <SubmitButton pendingLabel="Sending">Send report</SubmitButton>
      </div>
    </form>
  );
}
