import { cn } from "cn";
import type { ComponentProps } from "react";

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn("inline-flex w-fit items-center rounded-full bg-destructive/12 px-2 text-xs font-semibold whitespace-nowrap text-destructive", className)}
      {...props}
    />
  );
}
