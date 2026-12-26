"use client";

import { useState, type ToggleEvent } from "react";
import { quickLogAction, readQuickLogAction } from "@/app/quick-log-actions";
import { quickButtonClass } from "@/components/class-names";
import { QuickLogPanel } from "@/components/quick-log-panel";
import { usePopover } from "@/components/use-popover";
import { useQuickLog } from "@/components/use-quick-log";
import { gameHref } from "@/lib/params";

export function QuickLog({ slug, name, returnTo }: { slug: string; name: string; returnTo: string }) {
  const { trigger, menu } = usePopover();
  const [open, setOpen] = useState(false);
  const { result, pending, run } = useQuickLog();

  function toggle({ newState }: ToggleEvent<HTMLDivElement>) {
    setOpen(newState === "open");
    if (newState === "open") run(() => readQuickLogAction(slug));
  }

  return (
    <>
      <button {...trigger} aria-label={`Log ${name}`} className={`${quickButtonClass} ${open ? "opacity-100!" : ""}`}>
        +
      </button>
      <div {...menu} role="dialog" aria-label={`Log ${name}`} onToggle={toggle}>
        {open && (
          <QuickLogPanel
            name={name}
            href={gameHref(slug)}
            result={result}
            pending={pending}
            onChange={(change) => run(() => quickLogAction(slug, change, returnTo))}
          />
        )}
      </div>
    </>
  );
}
