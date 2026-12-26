"use client";

import { useId, type ReactNode } from "react";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { namedFields } from "@/lib/field-errors";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

export type AuthField = { name: string; label: string; type: string; autoComplete: string; hint?: string };

export type AuthFormSpec = { action: FormAction; fields: AuthField[]; submitLabel: string; pendingLabel: string };

type AuthFormProps = AuthFormSpec & { next: string | null; header: ReactNode; footer: ReactNode };

export function AuthForm({ action, fields, submitLabel, pendingLabel, next, header, footer }: AuthFormProps) {
  const { form, error, formAction, keptValue } = useFormAction(action);
  const errorId = useId();
  const invalid = namedFields(error, fields.map((field) => field.name));
  const single = invalid.length === 1 ? invalid[0] : null;

  return (
    <div className="mx-auto grid max-w-96 grid-cols-1 gap-5">
      {header}
      <form ref={form} action={formAction} className="grid grid-cols-1 gap-4">
        {next && <input type="hidden" name="next" value={next} />}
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
          return <Field key={field.name} {...props} type={type} autoCapitalize="none" spellCheck={false} />;
        })}
        <FormError id={errorId} message={single ? null : error} />
        <SubmitButton pendingLabel={pendingLabel}>{submitLabel}</SubmitButton>
      </form>
      {footer}
    </div>
  );
}
