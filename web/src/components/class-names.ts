const BUTTON_BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 font-semibold disabled:cursor-progress disabled:opacity-60";

const BUTTON_VARIANTS = {
  primary:
    "border border-blue bg-blue px-4 text-white hover:border-blue-deep hover:bg-blue-deep active:bg-ink",
  secondary: "border border-ink px-4 hover:bg-tint active:bg-rule",
  quiet: "min-w-11 px-2 text-sm text-ink-muted tabular-nums hover:text-blue active:bg-tint",
  inverse: "border border-white px-3 text-white hover:bg-blue-deep active:bg-ink",
  nav: "px-2 text-white decoration-2 underline-offset-8 hover:bg-blue-deep active:bg-ink aria-[current=page]:underline",
};

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export function buttonClass(variant: ButtonVariant): string {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]}`;
}

export const fieldClass = "min-h-11 w-full border border-ink bg-white px-3 text-ink";
