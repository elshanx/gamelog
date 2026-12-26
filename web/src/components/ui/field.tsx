import { cn } from "cn";
import type { ComponentProps } from "react";
import { ToneIcon } from "@/components/tone-icon";

export function Field({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="field" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

export function FieldSet(props: ComponentProps<"fieldset">) {
  return <fieldset data-slot="field-set" {...props} />;
}

export function FieldLegend({ className, ...props }: ComponentProps<"legend">) {
  return <legend data-slot="field-legend" className={cn("mb-1 font-semibold", className)} {...props} />;
}

export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="field-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function FieldError({ children, ...props }: ComponentProps<"p">) {
  return (
    <p data-slot="field-error" role="alert" className="flex items-baseline text-sm font-semibold text-destructive" {...props}>
      <ToneIcon tone="danger" />
      <span className="min-w-0 first-letter:uppercase">{children}</span>
    </p>
  );
}
