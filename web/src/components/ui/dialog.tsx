"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { useRef, type ComponentProps } from "react";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

const POPUP_CLASS =
  "fixed inset-0 z-50 m-auto flex h-fit max-h-[min(52rem,calc(100svh-1rem))] w-[min(36rem,calc(100vw-1rem))] max-w-[calc(100%-6px-2em)] flex-col gap-3 overflow-y-auto rounded-lg bg-popover p-5 text-sm font-normal text-popover-foreground shadow-[0_40px_80px_-30px_var(--shade),inset_0_0_0_1px_color-mix(in_oklab,var(--ink)_14%,transparent)] outline-none *:flex-none data-open:animate-rise";

export function DialogContent({ className, ...props }: ComponentProps<"div">) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-background/82" />
      <DialogPrimitive.Popup ref={popup} initialFocus={popup} data-slot="dialog-content" className={cn(POPUP_CLASS, className)} {...props} />
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<"h2">) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-lg font-bold text-foreground wrap-anywhere", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<"p">) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-muted-foreground", className)} {...props} />;
}
