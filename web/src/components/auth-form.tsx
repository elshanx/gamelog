"use client";

import { useActionState } from "react";
import type { FormAction } from "@/lib/form-state";

type AuthField = { name: string; label: string; type: string; autoComplete: string };

type AuthFormProps = { action: FormAction; fields: AuthField[]; submitLabel: string };

export function AuthForm({ action, fields, submitLabel }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="space-y-4">
      {fields.map(({ name, label, type, autoComplete }) => (
        <div key={name} className="flex flex-col gap-1">
          <label htmlFor={name}>{label}</label>
          <input id={name} name={name} type={type} autoComplete={autoComplete} required className="border" />
        </div>
      ))}
      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        {submitLabel}
      </button>
    </form>
  );
}
