import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { removeLogAction } from "@/app/quick-log-actions";
import { gamePath } from "@/lib/return-path";
import { saveLogAction } from "./actions";
import { draftAfterSave, logFormData, parseDraft, type LogValues, type SavedLog } from "./draft";
import { readDraft, writeDraft } from "./draft-store";

export type LogIntent = { type: "save"; values: LogValues } | { type: "remove" };

type LogResult = { error: string | null; done: LogIntent | null };

const UNREACHABLE = "Could not reach the server. Your text is still here, so try again.";

const IDLE: LogResult = { error: null, done: null };

async function send(slug: string, intent: LogIntent): Promise<LogResult> {
  try {
    const state =
      intent.type === "save"
        ? await saveLogAction(slug, { error: null }, logFormData(intent.values))
        : await removeLogAction(slug, gamePath(slug));
    return state ? { error: state.error, done: intent } : IDLE;
  } catch (error) {
    unstable_rethrow(error);
    return { error: UNREACHABLE, done: intent };
  }
}

export function useLogActions(slug: string, key: string, log: SavedLog) {
  const [result, dispatch, pending] = useActionState(
    (_previous: LogResult, intent: LogIntent) => send(slug, intent),
    IDLE,
  );
  const [seen, setSeen] = useState<LogResult | null>(null);
  const handled = useRef(IDLE);
  const base = log?.updatedAt ?? null;
  const done = result.error || seen === result ? null : result.done;

  useEffect(() => {
    if (handled.current === result) return;
    handled.current = result;
    if (result.error || !result.done) return;
    const { done: intent } = result;
    writeDraft(key, intent.type === "save" ? draftAfterSave(parseDraft(readDraft(key)), intent.values, base) : null);
  }, [result, key, base]);

  useLayoutEffect(() => () => setSeen(result), [result]);

  const run = (intent: LogIntent) => startTransition(() => dispatch(intent));
  return { error: result.error, done, pending, run };
}
