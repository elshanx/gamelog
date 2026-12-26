"use client";

import type { ReactElement, ReactNode } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useOverlay } from "@/lib/use-overlay";

export function CloseButton({ children }: { children: ReactNode }) {
  return <DialogClose render={<Button variant="ghost" />}>{children}</DialogClose>;
}

type ModalProps = { trigger: ReactElement; title: string; confirm?: boolean; children: ReactNode };

export function Modal({ trigger, title, confirm, children }: ModalProps) {
  const { open, setOpen } = useOverlay();
  const content = (
    <>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        {children}
      </DialogContent>
    </>
  );
  if (confirm) {
    return (
      <AlertDialog open={open} onOpenChange={setOpen}>
        {content}
      </AlertDialog>
    );
  }
  return (
    <Dialog open={open} onOpenChange={setOpen} disablePointerDismissal>
      {content}
    </Dialog>
  );
}
