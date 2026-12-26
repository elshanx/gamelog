"use client";

import { useState, type ToggleEvent } from "react";
import { quickLogAction, readQuickLogAction, removeLogAction } from "@/app/quick-log-actions";
import { buttonClass, quickButtonClass } from "@/components/class-names";
import { QuickLogPanel } from "@/components/quick-log-panel";
import { usePopover } from "@/components/use-popover";
import { useQuickLog } from "@/components/use-quick-log";
import { gameHref } from "@/lib/params";

type QuickLogProps = { slug: string; name: string; returnTo: string; label?: string };

export function QuickLog({ slug, name, returnTo, label }: QuickLogProps) {
  const { trigger, menu } = usePopover();
  const [open, setOpen] = useState(false);
  const { result, pending, run } = useQuickLog();

  function toggle({ newState }: ToggleEvent<HTMLDivElement>) {
    setOpen(newState === "open");
    if (newState === "open") run(() => readQuickLogAction(slug));
  }

  return (
    <>
      <button
        {...trigger}
        aria-label={label ? `${label}: ${name}` : `Log ${name}`}
        className={label ? buttonClass("quiet") : `${quickButtonClass} ${open ? "opacity-100!" : ""}`}
      >
        {label ?? "+"}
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
