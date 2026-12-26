import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";

const serverToken = () => null;

export function useResetToken(): string | null {
  return useSyncExternalStore(subscribe, readToken, serverToken);
}
