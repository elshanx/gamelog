import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import type { QuickLogResult } from "@/lib/quick-log";

const IDLE: QuickLogResult = { log: null, error: null, saved: false };

const UNREACHABLE = "Could not reach the server. Try again.";

export function useQuickLog() {
  const [result, setResult] = useState(IDLE);
  const [pending, startTransition] = useTransition();

  const run = (request: () => Promise<QuickLogResult>) =>
    startTransition(async () => {
      try {
        const next = await request();
        setResult((previous) => (next.error ? { ...next, log: previous.log } : next));
      } catch (error) {
        unstable_rethrow(error);
        setResult((previous) => ({ ...previous, error: UNREACHABLE, saved: false }));
      }
    });

  return { result, pending, run };
}
