"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ToneIcon } from "@/components/tone-icon";
import { Button } from "@/components/ui/button";

export function LoadError({ what }: { what: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      <p role="alert" className="text-danger">
        <ToneIcon tone="danger" />
        Could not load {what}.
      </p>
      <Button
        variant="secondary"
        aria-disabled={pending}
        onClick={() => !pending && startTransition(() => router.refresh())}
      >
        {pending ? "Trying again" : "Try again"}
      </Button>
    </div>
  );
}
