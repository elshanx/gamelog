"use client";

import { useId, useState, type ReactNode } from "react";
import { buttonClass } from "@/components/class-names";

export const showAsModal = (dialog: HTMLDialogElement | null) => {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.focus();
};

export const closeDialog = (from: HTMLElement) => from.closest("dialog")?.close();

export function CloseButton({ children }: { children: ReactNode }) {
  return (
    <button type="button" className={buttonClass("quiet")} onClick={({ currentTarget }) => closeDialog(currentTarget)}>
      {children}
    </button>
  );
}

type ModalProps = { trigger: string; triggerClass: string; title: string; children: ReactNode };

export function Modal({ trigger, triggerClass, title, children }: ModalProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  return (
    <>
      <button type="button" className={triggerClass} aria-label={title} onClick={() => setOpen(true)}>
        {trigger}
      </button>
      {open && (
        <dialog ref={showAsModal} tabIndex={-1} className="picker text-sm font-normal" aria-labelledby={titleId} onClose={() => setOpen(false)}>
          <h2 id={titleId} className="text-lg font-bold text-ink wrap-anywhere">
            {title}
          </h2>
          {children}
        </dialog>
      )}
    </>
  );
}
