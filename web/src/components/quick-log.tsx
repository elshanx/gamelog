"use client";

import { useState, type ToggleEvent } from "react";
import { quickLogAction, readQuickLogAction, removeLogAction } from "@/app/quick-log-actions";
import { buttonClass, quickButtonClass } from "@/components/class-names";
import { QuickLogPanel } from "@/components/quick-log-panel";
import { usePopover } from "@/components/use-popover";
import { useQuickLog } from "@/components/use-quick-log";
import { gameHref } from "@/lib/params";

const TRIGGERS = {
  add: { text: "+", action: "Log ", className: quickButtonClass },
  cover: { text: "⋯", action: "Edit log: ", className: `${quickButtonClass} opacity-100!` },
  row: { text: "Edit log", action: "Edit log: ", className: buttonClass("quiet") },
};

type QuickLogProps = { slug: string; name: string; returnTo: string; variant?: keyof typeof TRIGGERS };

export function QuickLog({ slug, name, returnTo, variant = "add" }: QuickLogProps) {
  const { text, action, className } = TRIGGERS[variant];
  const { trigger, menu } = usePopover();
  const [open, setOpen] = useState(false);
  const { result, pending, run } = useQuickLog();

  function toggle({ newState }: ToggleEvent<HTMLDivElement>) {
    setOpen(newState === "open");
    if (newState === "open") run(() => readQuickLogAction(slug));
  }

  return (
    <>
      <button {...trigger} aria-label={`${action}${name}`} className={`${className} ${open ? "opacity-100!" : ""}`}>
        {text}
      </button>
      <div {...menu} role="dialog" aria-label={`Log ${name}`} onToggle={toggle}>
        {open && (
          <QuickLogPanel
            name={name}
            href={gameHref(slug)}
            result={result}
            pending={pending}
            onChange={(change) => run(() => quickLogAction(slug, change, returnTo))}
            onRemove={() => run(() => removeLogAction(slug, returnTo))}
          />
        )}
      </div>
    </>
  );
}
