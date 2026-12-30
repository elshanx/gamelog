"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";
import type { ComponentProps } from "react";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

const POPUP_CLASS =
  "motion-pop max-h-(--available-height) w-64 overflow-y-auto rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-[0_12px_32px_-12px_var(--shade)]";

export function PopoverContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner align="end" sideOffset={4} className="z-50">
        <PopoverPrimitive.Popup data-slot="popover-content" className={cn(POPUP_CLASS, className)} {...props} />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}
