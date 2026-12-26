import type { components } from "@/lib/api-types.gen";

export type Theme = components["schemas"]["Theme"];

export const DEFAULT_THEME: Theme = {
  deep: "#14161a",
  panel: "#1d2026",
  accent: "#ff6b5e",
  soft: "#c5c8ce",
  ink: "#e8e9ec",
  mute: "#9aa0aa",
};

const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

const TOKENS = Object.keys(DEFAULT_THEME) as (keyof Theme)[];

export function safeTheme(theme: Theme | null | undefined): Theme {
  if (!theme) return DEFAULT_THEME;
  return TOKENS.every((token) => HEX_COLOUR.test(theme[token])) ? theme : DEFAULT_THEME;
}

export function themeVars(theme: Theme | null | undefined): Record<string, string> {
  const safe = safeTheme(theme);
  return Object.fromEntries(TOKENS.map((token) => [`--${token}`, safe[token]]));
}
