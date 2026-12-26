import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import type { ComponentProps } from "react";

export const controlClass =
  "min-h-11 w-full min-w-0 rounded-md bg-secondary px-3 text-foreground ring-1 ring-input ring-inset pointer-fine:min-h-9 aria-invalid:ring-2 aria-invalid:ring-destructive";

const FILE_CLASS =
  "w-full min-w-0 text-soft file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-3 file:font-semibold file:text-foreground pointer-fine:file:min-h-9";

export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return <InputPrimitive type={type} data-slot="input" className={cn(type === "file" ? FILE_CLASS : controlClass, className)} {...props} />;
}
