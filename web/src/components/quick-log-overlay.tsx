"use client";

import type { ReactElement, ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsPhone } from "@/components/use-is-phone";

type QuickLogOverlayProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  trigger: ReactElement;
  children: ReactNode;
};

export function QuickLogOverlay({ open, onOpenChange, label, trigger, children }: QuickLogOverlayProps) {
  if (useIsPhone()) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger render={trigger} />
        <SheetContent aria-label={label}>{children}</SheetContent>
      </Sheet>
    );
  }
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent aria-label={label}>{children}</PopoverContent>
    </Popover>
  );
}
