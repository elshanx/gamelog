const BUTTON_BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-transform duration-150 ease-snap active:scale-97 disabled:cursor-progress disabled:opacity-60";

const BUTTON_VARIANTS = {
  primary: "bg-accent px-6 font-bold text-deep hover:bg-soft",
  secondary: "bg-panel/92 px-5 text-ink ring-1 ring-rule ring-inset hover:bg-panel",
  quiet: "bg-deep/85 px-4 text-sm text-ink hover:bg-panel",
  nav: "px-3 text-sm text-ink hover:bg-tint sm:px-4 aria-[current=page]:bg-ink aria-[current=page]:font-bold aria-[current=page]:text-deep",
};

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export function buttonClass(variant: ButtonVariant): string {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]}`;
}

export const fieldClass = "min-h-11 w-full rounded-field bg-deep/80 px-3 text-ink ring-1 ring-ink/40 ring-inset";
