"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { fieldClass } from "@/components/class-names";
import { ToneIcon } from "@/components/tone-icon";

type FieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  invalid?: boolean;
  describedBy?: string;
  trailing?: ReactNode;
};

const INVALID = "aria-invalid:ring-2 aria-invalid:ring-danger";

function useControl({ name, hint, error, invalid, describedBy }: FieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error ? `${id}-error` : invalid && describedBy].filter(Boolean).join(" ");
  return { id, name, "aria-invalid": error || invalid ? true : undefined, "aria-describedby": described || undefined };
}

function FieldShell({ id, label, hint, error, trailing, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="relative">
        {children}
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-baseline text-sm font-semibold text-danger">
          <ToneIcon tone="danger" />
          <span className="min-w-0 first-letter:uppercase">{error}</span>
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-mute">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Field({ label, hint, error, invalid, describedBy, trailing, name, className = "", ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const control = useControl({ name, label, hint, error, invalid, describedBy });
  return (
    <FieldShell id={control.id} name={name} label={label} hint={hint} error={error} trailing={trailing}>
      <input {...input} {...control} className={`${fieldClass} ${INVALID} ${className}`} />
    </FieldShell>
  );
}

export function TextAreaField({ label, hint, error, invalid, describedBy, name, ...textarea }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const control = useControl({ name, label, hint, error, invalid, describedBy });
  return (
    <FieldShell id={control.id} name={name} label={label} hint={hint} error={error}>
      <textarea {...textarea} {...control} className={`${fieldClass} block py-2.5 ${INVALID}`} />
    </FieldShell>
  );
}
