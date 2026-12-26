"use client";

import { cn } from "cn";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Field, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  invalid?: boolean;
  describedBy?: string;
  trailing?: ReactNode;
};

function useControl({ name, hint, error, invalid, describedBy }: FieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error ? `${id}-error` : invalid && describedBy].filter(Boolean).join(" ");
  return { id, name, "aria-invalid": error || invalid ? true : undefined, "aria-describedby": described || undefined };
}

function FieldShell({ id, label, hint, error, trailing, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {children}
        {trailing}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
    </Field>
  );
}

export function TextField({ label, hint, error, invalid, describedBy, trailing, name, className, ...input }: FieldProps & ComponentProps<"input">) {
  const control = useControl({ name, label, hint, error, invalid, describedBy });
  return (
    <FieldShell id={control.id} name={name} label={label} hint={hint} error={error} trailing={trailing}>
      <Input {...input} {...control} className={cn(className)} />
    </FieldShell>
  );
}

export function TextAreaField({ label, hint, error, invalid, describedBy, name, ...textarea }: FieldProps & ComponentProps<"textarea">) {
  const control = useControl({ name, label, hint, error, invalid, describedBy });
  return (
    <FieldShell id={control.id} name={name} label={label} hint={hint} error={error}>
      <Textarea {...textarea} {...control} />
    </FieldShell>
  );
}
