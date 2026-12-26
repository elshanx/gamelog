"use client";

import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import type { ModerationAction } from "@/lib/moderation";
import { useFormAction } from "@/lib/use-form-action";
import { resolveAction } from "./actions";

export type ActionOption = { value: ModerationAction; label: string };

export function ResolveForm({ reportId, options }: { reportId: number; options: ActionOption[] }) {
  const { form, error, formAction } = useFormAction(resolveAction.bind(null, reportId));
  return (
    <form ref={form} action={formAction} className="grid justify-items-start gap-2">
      <fieldset className="flex flex-wrap gap-x-4">
        <legend className="sr-only">What to do</legend>
        {options.map(({ value, label }) => (
          <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 pointer-fine:min-h-8">
            <input type="checkbox" name="action" value={value} />
            {label}
          </label>
        ))}
      </fieldset>
      <FormError message={error} />
      <SubmitButton variant="secondary" pendingLabel="Saving">
        Close report
      </SubmitButton>
      <p className="text-xs text-mute">With nothing ticked the report is dismissed.</p>
    </form>
  );
}
