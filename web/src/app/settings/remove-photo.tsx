"use client";

import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

export function RemovePhoto({ action }: { action: FormAction }) {
  const { form, error, formAction } = useFormAction(action);
  return (
    <form ref={form} action={formAction} className="grid justify-items-start gap-2">
      <SubmitButton variant="ghost" pendingLabel="Removing">
        Remove
      </SubmitButton>
      <FormError message={error} />
    </form>
  );
}
