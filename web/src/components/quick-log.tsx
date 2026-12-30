"use client";

import { quickLogAction, readQuickLogAction, removeLogAction } from "@/app/quick-log-actions";
import { QuickLogOverlay } from "@/components/quick-log-overlay";
import { QuickLogPanel } from "@/components/quick-log-panel";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useQuickLog } from "@/components/use-quick-log";
import { gameHref } from "@/lib/params";
import { useOverlay } from "@/lib/use-overlay";

type Trigger = { text: string; action: string; style: Pick<ButtonProps, "variant" | "size" | "className"> };

const TRIGGERS = {
  add: { text: "+", action: "Log ", style: { variant: "tile", size: "tile" } },
  cover: { text: "⋯", action: "Edit log: ", style: { variant: "tile", size: "tile", className: "opacity-100 pointer-fine:opacity-100" } },
  row: { text: "Edit log", action: "Edit log: ", style: { variant: "ghost" } },
  text: { text: "Log it", action: "Log ", style: { variant: "muted", size: "text" } },
} satisfies Record<string, Trigger>;

type QuickLogProps = { slug: string; name: string; returnTo: string; variant?: keyof typeof TRIGGERS };

export function QuickLog({ slug, name, returnTo, variant = "add" }: QuickLogProps) {
  const { text, action, style }: Trigger = TRIGGERS[variant];
  const { open, setOpen } = useOverlay();
  const { result, pending, run } = useQuickLog();

  function change(next: boolean) {
    setOpen(next);
    if (next) run(() => readQuickLogAction(slug));
  }

  const trigger = (
    <Button {...style} aria-label={`${action}${name}`}>
      {text}
    </Button>
  );

  return (
    <QuickLogOverlay open={open} onOpenChange={change} label={`Log ${name}`} trigger={trigger}>
      <QuickLogPanel
        name={name}
        href={gameHref(slug)}
        result={result}
        pending={pending}
        onChange={(next) => run(() => quickLogAction(slug, next, returnTo))}
        onRemove={() => run(() => removeLogAction(slug, returnTo))}
      />
    </QuickLogOverlay>
  );
}
