"use client";

import { useId, type ReactNode } from "react";
import { TextField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import type { ButtonVariant } from "@/components/ui/button";
import { namedFields } from "@/lib/field-errors";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

export type FormFieldSpec = { name: string; label: string; type: string; autoComplete: string; hint?: string };

export type FieldsFormSpec = {
  action: FormAction;
  fields: FormFieldSpec[];
  submitLabel: string;
  pendingLabel: string;
  variant?: ButtonVariant;
};

type FieldsFormProps = FieldsFormSpec & { hidden?: Record<string, string>; done?: ReactNode; inSettings?: boolean };

export function FieldsForm({ action, fields, submitLabel, pendingLabel, variant, hidden = {}, done, inSettings }: FieldsFormProps) {
  const { form, state, error, formAction, keptValue } = useFormAction(action);
  const errorId = useId();
  const invalid = namedFields(error, fields.map((field) => field.name));
  const single = invalid.length === 1 ? invalid[0] : null;
  const message = state.saved && done ? <div role="status">{done}</div> : null;
  if (message && !inSettings) return message;

  return (
    <form ref={form} action={formAction} className="grid grid-cols-1 gap-4">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {fields.map(({ type, ...field }) => {
        const props = {
          ...field,
          defaultValue: keptValue(field.name),
          required: true,
          error: single === field.name ? error : null,
          invalid: invalid.includes(field.name),
          describedBy: errorId,
        };
        if (type === "password") return <PasswordField key={field.name} {...props} />;
        return <TextField key={field.name} {...props} type={type} autoCapitalize="none" spellCheck={false} />;
      })}
      <FormError id={errorId} message={single ? null : error} />
      <div className={inSettings ? "grid sm:justify-start" : "grid"}>
        <SubmitButton variant={variant} pendingLabel={pendingLabel}>
          {submitLabel}
        </SubmitButton>
      </div>
      {message}
    </form>
  );
}
