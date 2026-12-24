"use client";

import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Case, type CaseGame } from "@/components/case";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { namedFields } from "@/lib/field-errors";
import { longestWordLength } from "@/lib/format";
import type { FormAction } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

export type AuthField = { name: string; label: string; type: string; autoComplete: string; hint?: string };

export type AuthFormSpec = { action: FormAction; fields: AuthField[]; submitLabel: string; pendingLabel: string };

type AuthFormProps = AuthFormSpec & { next: string | null; game: CaseGame | null; header: ReactNode; footer: ReactNode };

const playerCase = (typed: string): CaseGame => ({ name: typed.split("@")[0].trim() || "Player one", coverUrl: "", theme: null });

export function AuthForm({ action, fields, submitLabel, pendingLabel, next, game, header, footer }: AuthFormProps) {
  const { form, error, formAction, keptValue } = useFormAction(action);
  const [typed, setTyped] = useState(() => keptValue(fields[0].name));
  const errorId = useId();
  const invalid = namedFields(error, fields.map((field) => field.name));
  const single = invalid.length === 1 ? invalid[0] : null;

  function follow({ target }: FormEvent<HTMLFormElement>) {
    if (target instanceof HTMLInputElement && target.name === fields[0].name) setTyped(target.value);
  }

  const shown = game ?? playerCase(typed);

  return (
    <div className="auth">
      <div className="auth-column">
        {header}
        <form ref={form} action={formAction} onInput={follow} className="form-panel">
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
      <div aria-hidden="true" className="auth-case">
        <Case game={shown} style={{ "--word": longestWordLength(shown.name) } as CSSProperties} eager />
      </div>
    </div>
  );
}
