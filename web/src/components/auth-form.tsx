import type { ComponentProps, ReactNode } from "react";
import { FieldsForm } from "@/components/fields-form";

type AuthFormProps = ComponentProps<typeof FieldsForm> & { header: ReactNode; footer: ReactNode };

export function AuthForm({ header, footer, ...form }: AuthFormProps) {
  return (
    <div className="mx-auto grid max-w-96 grid-cols-1 gap-5">
      {header}
      <FieldsForm {...form} />
      {footer}
    </div>
  );
}
