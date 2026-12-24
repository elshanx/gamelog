import { useSyncExternalStore } from "react";
import { editDraft, parseDraft, readForm, type LogValues, type SavedLog } from "./draft";
import { readDraft, subscribeDrafts, writeDraft } from "./draft-store";

export function useDraft(key: string, log: SavedLog) {
  const text = useSyncExternalStore(subscribeDrafts, () => readDraft(key), () => null);
  const form = readForm(parseDraft(text), log);
  const edit = (changes: Partial<LogValues>) => writeDraft(key, editDraft(form.draft, log, changes));
  const discard = () => writeDraft(key, null);
  return { ...form, edit, discard };
}
