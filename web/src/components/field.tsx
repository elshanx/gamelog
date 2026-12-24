import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { fieldClass } from "@/components/class-names";

type Named = { name: string; label: string };

function FieldShell({ name, label, children }: Named & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Field({ label, name, ...input }: Named & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell name={name} label={label}>
      <input {...input} id={name} name={name} className={fieldClass} />
    </FieldShell>
  );
}

export function TextAreaField({ label, name, ...textarea }: Named & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell name={name} label={label}>
      <textarea {...textarea} id={name} name={name} className={`${fieldClass} py-2.5`} />
    </FieldShell>
  );
}
