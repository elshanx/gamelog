"use client";

import { Field, TextAreaField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";
import { MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH } from "@/lib/validation";

type SettingsFormProps = { action: FormAction; displayName: string; bio: string };

export function SettingsForm({ action, displayName, bio }: SettingsFormProps) {
  const { error, formAction, keptValue } = useFormAction(action);
  return (
    <form action={formAction} className="space-y-4">
      <Field
        label="Display name"
        name="displayName"
        defaultValue={keptValue("displayName", displayName)}
        required
        maxLength={MAX_DISPLAY_NAME_LENGTH}
      />
      <TextAreaField label="Bio" name="bio" defaultValue={keptValue("bio", bio)} maxLength={MAX_BIO_LENGTH} rows={4} />
      <FormError message={error} />
      <SubmitButton pendingLabel="Saving">Save</SubmitButton>
    </form>
  );
}
