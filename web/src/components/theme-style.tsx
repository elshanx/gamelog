"use client";

import { themeCss, type Theme } from "@/lib/theme";

function enableWhileShown(style: HTMLStyleElement) {
  style.media = "";
  return () => {
    style.media = "not all";
  };
}

export function ThemeStyle({ theme }: { theme: Theme | null }) {
  return <style ref={enableWhileShown}>{themeCss(theme)}</style>;
}
