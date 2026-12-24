import type { Draft } from "./draft";

const fallback = new Map<string, string>();

const listeners = new Set<() => void>();

export function subscribeDrafts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readDraft(key: string): string | null {
  const kept = fallback.get(key);
  if (kept !== undefined) return kept;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeDraft(key: string, draft: Draft | null): void {
  const text = draft && JSON.stringify(draft);
  fallback.delete(key);
  try {
    if (text) window.sessionStorage.setItem(key, text);
    else window.sessionStorage.removeItem(key);
  } catch {
    if (text) fallback.set(key, text);
  }
  listeners.forEach((listener) => listener());
}
