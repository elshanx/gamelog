import { cn } from "cn";
import type { ComponentProps } from "react";
import { controlClass } from "@/components/ui/input";

export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <div data-slot="native-select-wrapper" className="relative w-fit">
      <select data-slot="native-select" className={cn(controlClass, "w-auto cursor-pointer appearance-none pr-7 pl-2.5", className)} {...props} />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 fill-none stroke-current text-muted-foreground"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
