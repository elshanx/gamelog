import { useLayoutEffect, useState } from "react";
import { buttonClass } from "@/components/class-names";

type RemoveLogProps = { pending: boolean; onRemove: () => void };

const focusOnOpen = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

export function RemoveLog({ pending, onRemove }: RemoveLogProps) {
  const [asking, setAsking] = useState(false);
  useLayoutEffect(() => () => setAsking(false), []);

  if (!asking) {
    return (
      <button type="button" className="log-remove" onClick={() => setAsking(true)}>
        Remove log
      </button>
    );
  }
  return (
    <div role="group" aria-label="Remove this log?" className="flex flex-wrap items-center justify-center gap-2">
      <p className="w-full text-center text-sm font-semibold">Remove your rating and review for good?</p>
      <button type="button" disabled={pending} className={buttonClass("secondary")} onClick={onRemove}>
        {pending ? "Removing" : "Remove"}
      </button>
      <button ref={focusOnOpen} type="button" className={buttonClass("quiet")} onClick={() => setAsking(false)}>
        Keep it
      </button>
    </div>
  );
}
