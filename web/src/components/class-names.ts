const BUTTON_BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-field font-semibold whitespace-nowrap pointer-fine:min-h-9 disabled:cursor-progress disabled:opacity-60";

const BUTTON_VARIANTS = {
  primary: "bg-accent px-4 text-deep hover:brightness-110",
  secondary: "bg-panel px-4 text-ink ring-1 ring-rule ring-inset hover:bg-tint",
  quiet: "px-3 text-ink hover:bg-tint",
  danger: "bg-panel px-4 text-danger ring-1 ring-danger/50 ring-inset hover:bg-danger/12",
  nav: "px-2 text-mute hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink",
};

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export function buttonClass(variant: ButtonVariant): string {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]}`;
}

export const fieldClass = "min-h-11 w-full rounded-field bg-panel px-3 text-ink ring-1 ring-ink/40 ring-inset pointer-fine:min-h-9";

export const quickButtonClass =
  "pointer-events-auto flex size-11 cursor-pointer items-center justify-center rounded-xl border-6 border-transparent bg-deep/90 bg-clip-padding text-xl text-ink pointer-fine:size-8 pointer-fine:rounded-field pointer-fine:border-0 pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100";

export const reportClass =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-field px-2 text-xs text-mute hover:text-ink pointer-fine:min-h-7";

export const segmentGroupClass = "grid grid-cols-3 rounded-field ring-1 ring-rule *:first:rounded-l-field *:last:rounded-r-field";

export const segmentClass =
  "flex min-h-11 cursor-pointer items-center justify-center hover:bg-tint pointer-fine:min-h-9 focus-visible:-outline-offset-4 has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent aria-pressed:bg-ink aria-pressed:font-semibold aria-pressed:text-deep aria-pressed:focus-visible:outline-deep has-checked:bg-ink has-checked:font-semibold has-checked:text-deep has-checked:has-focus-visible:outline-deep";
