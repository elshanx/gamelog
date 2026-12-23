"use client";

import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

type AuthField = { name: string; label: string; type: string; autoComplete: string };

type AuthFormProps = { action: FormAction; fields: AuthField[]; submitLabel: string; pendingLabel: string };

export function AuthForm({ action, fields, submitLabel, pendingLabel }: AuthFormProps) {
  const { error, formAction, keptValue } = useFormAction(action);
  return (
    <form action={formAction} className="space-y-4">
      {fields.map((field) => (
        <Field key={field.name} {...field} defaultValue={keptValue(field.name)} required />
      ))}
      <FormError message={error} />
      <SubmitButton pendingLabel={pendingLabel}>{submitLabel}</SubmitButton>
    </form>
  );
}
