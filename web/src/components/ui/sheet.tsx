"use client";

import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;

const POPUP_CLASS =
  "fixed inset-x-0 bottom-0 z-50 max-h-svh overflow-y-auto overscroll-contain rounded-t-xl border border-border bg-popover p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-popover-foreground shadow-[0_-12px_32px_-12px_var(--shade)] motion-sheet";

export function SheetContent({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Backdrop className="fixed inset-0 z-50 bg-shade/40 motion-fade" />
      <SheetPrimitive.Popup data-slot="sheet-content" className={cn(POPUP_CLASS, className)} {...props}>
        {children}
        <SheetPrimitive.Close className={buttonVariants({ variant: "secondary", className: "sr-only focus-visible:not-sr-only focus-visible:mt-2 focus-visible:flex focus-visible:w-full" })}>
          Close
        </SheetPrimitive.Close>
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  );
}
