"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass, type ButtonVariant } from "@/components/class-names";

type SubmitButtonProps = {
  children: ReactNode;
  pendingLabel: string;
  variant?: ButtonVariant;
  label?: string;
};

export function SubmitButton({ children, pendingLabel, variant = "primary", label }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-label={pending ? undefined : label} className={buttonClass(variant)}>
      {pending ? pendingLabel : children}
    </button>
  );
}
