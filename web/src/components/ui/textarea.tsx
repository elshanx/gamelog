import { cn } from "cn";
import type { ComponentProps } from "react";
import { controlClass } from "@/components/ui/input";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(controlClass, "block py-2.5", className)} {...props} />;
}
