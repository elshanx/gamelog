import { useLayoutEffect, useState } from "react";
import { buttonClass } from "@/components/class-names";

type RemoveLogProps = { hasReview: boolean; pending: boolean; onRemove: () => void };

const focusOnOpen = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

export function RemoveLog({ hasReview, pending, onRemove }: RemoveLogProps) {
  const [asking, setAsking] = useState(false);
  useLayoutEffect(() => () => setAsking(false), []);

  if (!asking) {
    return (
      <button
        type="button"
        aria-disabled={pending}
        className={`${buttonClass("secondary")} mt-2 w-full`}
        onClick={() => {
          if (pending) return;
          if (hasReview) setAsking(true);
          else onRemove();
        }}
      >
        Remove log
      </button>
    );
  }
  return (
    <div role="group" aria-label="Remove this log?" className="mt-2 grid grid-cols-2 gap-2">
      <p className="col-span-2 font-semibold">Remove this log? Your review is deleted too.</p>
      <button
        type="button"
        aria-disabled={pending}
        className={buttonClass("secondary")}
        onClick={() => !pending && onRemove()}
      >
        {pending ? "Removing" : "Delete log"}
      </button>
      <button ref={focusOnOpen} type="button" className={buttonClass("quiet")} onClick={() => setAsking(false)}>
        Keep it
      </button>
    </div>
  );
}
