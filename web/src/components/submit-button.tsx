"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

type SubmitButtonProps = ButtonProps & { pendingLabel: string; label?: string };

export function SubmitButton({ children, pendingLabel, label, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button {...props} type="submit" disabled={pending} aria-label={pending ? undefined : label}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
