"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { buttonClass } from "@/components/class-names";

export function LoadError({ what }: { what: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      <p role="alert" className="text-mute">
        Could not load {what}.
      </p>
      <button
        type="button"
        aria-disabled={pending}
        onClick={() => !pending && startTransition(() => router.refresh())}
        className={buttonClass("secondary")}
      >
        {pending ? "Trying again" : "Try again"}
      </button>
    </div>
  );
}
