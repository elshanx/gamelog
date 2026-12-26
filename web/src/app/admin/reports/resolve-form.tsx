"use client";

import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import type { ModerationAction } from "@/lib/moderation";
import { keepFields, useFormAction } from "@/lib/use-form-action";
import { resolveAction } from "./actions";

export type ActionOption = { value: ModerationAction; label: string };

export function ResolveForm({ reportId, options }: { reportId: number; options: ActionOption[] }) {
  const { form, error, formAction } = useFormAction(resolveAction.bind(null, reportId));
  return (
    <form ref={form} action={formAction} onReset={keepFields} className="grid justify-items-start gap-2">
      <FieldSet className="flex flex-wrap gap-x-4">
        <FieldLegend className="sr-only">What to do</FieldLegend>
        {options.map(({ value, label }) => (
          <Label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 font-normal pointer-fine:min-h-8">
            <Checkbox name="action" value={value} />
            {label}
          </Label>
        ))}
      </FieldSet>
      <FormError message={error} />
      <SubmitButton variant="secondary" pendingLabel="Saving">
        Close report
      </SubmitButton>
      <p className="text-xs text-mute">With nothing ticked the report is dismissed.</p>
    </form>
  );
}
