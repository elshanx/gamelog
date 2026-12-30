"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";

export function DropdownMenu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root modal={false} {...props} />;
}

export const DropdownMenuTrigger = MenuPrimitive.Trigger;

const POSITIONER_CLASS = "z-50 max-sm:fixed! max-sm:inset-x-0! max-sm:top-auto! max-sm:bottom-0! max-sm:transform-none!";

const POPUP_CLASS =
  "w-64 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-[0_12px_32px_-12px_var(--shade)] outline-none max-sm:w-full max-sm:rounded-t-xl max-sm:rounded-b-none max-sm:p-4 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))] max-sm:motion-sheet sm:motion-pop";

const ITEM_CLASS = buttonVariants({ variant: "ghost", className: "w-full justify-start data-highlighted:bg-accent" });

export function DropdownMenuContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Backdrop className="fixed inset-0 z-50 bg-shade/40 motion-fade sm:hidden" />
      <MenuPrimitive.Positioner align="end" sideOffset={4} className={POSITIONER_CLASS}>
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={cn(POPUP_CLASS, className)} {...props} />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({ className, ...props }: MenuPrimitive.Item.Props & { className?: string }) {
  return <MenuPrimitive.Item data-slot="dropdown-menu-item" className={cn(ITEM_CLASS, className)} {...props} />;
}

export function DropdownMenuLinkItem({ className, ...props }: MenuPrimitive.LinkItem.Props & { className?: string }) {
  return <MenuPrimitive.LinkItem data-slot="dropdown-menu-link-item" closeOnClick className={cn(ITEM_CLASS, className)} {...props} />;
}
