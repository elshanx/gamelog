import type { components } from "@/lib/api-types.gen";

export type Theme = components["schemas"]["Theme"];

export const DEFAULT_THEME: Theme = {
  deep: "#040f1b",
  panel: "#101f2d",
  accent: "#82adfd",
  soft: "#c6dafd",
  ink: "#f1f4fb",
  mute: "#c2cbdd",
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

export function themeCss(theme: Theme | null | undefined): string {
  const declarations = Object.entries(themeVars(theme)).map(([name, value]) => `${name}:${value}`);
  return `:root{${declarations.join(";")}}`;
}
