import { useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type RemoveLogProps = { hasReview: boolean; pending: boolean; onRemove: () => void };

const focusOnOpen = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

export function RemoveLog({ hasReview, pending, onRemove }: RemoveLogProps) {
  const [asking, setAsking] = useState(false);
  useLayoutEffect(() => () => setAsking(false), []);

  if (!asking) {
    return (
      <Button
        variant="secondary"
        aria-disabled={pending}
        className="mt-2 w-full"
        onClick={() => {
          if (pending) return;
          if (hasReview) setAsking(true);
          else onRemove();
        }}
      >
        Remove log
      </Button>
    );
  }
  return (
    <div role="group" aria-label="Remove this log?" className="mt-2 grid grid-cols-2 gap-2">
      <p className="col-span-2 font-semibold">Remove this log? Your review is deleted too.</p>
      <Button variant="secondary" aria-disabled={pending} onClick={() => !pending && onRemove()}>
        {pending ? "Removing" : "Delete log"}
      </Button>
      <Button ref={focusOnOpen} variant="ghost" onClick={() => setAsking(false)}>
        Keep it
      </Button>
    </div>
  );
}
