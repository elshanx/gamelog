import { useSyncExternalStore } from "react";

const PHONE = "(width < 40rem)";

function subscribe(onChange: () => void) {
  const media = matchMedia(PHONE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useIsPhone() {
  return useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false);
}
