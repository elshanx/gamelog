import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const variants = cva("inline-flex cursor-pointer items-center justify-center gap-2 rounded-md transition-[transform,opacity] duration-150 ease-snap active:scale-[0.97] disabled:cursor-progress disabled:opacity-60", {
  variants: {
    variant: {
      default: "bg-primary px-4 font-semibold text-primary-foreground hover:brightness-110",
      secondary: "bg-secondary px-4 font-semibold text-secondary-foreground ring-1 ring-border ring-inset hover:bg-accent",
      ghost: "px-3 font-semibold text-foreground hover:bg-accent",
      destructive: "bg-secondary px-4 font-semibold text-destructive ring-1 ring-destructive/50 ring-inset hover:bg-destructive/12",
      outline: "px-2 text-foreground ring-1 ring-border ring-inset aria-pressed:text-primary aria-pressed:ring-primary",
      muted: "px-2 text-muted-foreground hover:text-foreground",
      nav: "px-2 font-semibold text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground",
      link: "link font-semibold",
      icon: "rounded-full hover:bg-foreground/14 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:opacity-35",
      tile: "pointer-events-auto rounded-xl border-6 border-transparent bg-background/90 bg-clip-padding text-xl text-foreground group-hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-fine:rounded-md pointer-fine:border-0 pointer-fine:opacity-0",
    },
    size: {
      default: "min-h-11 whitespace-nowrap pointer-fine:min-h-9",
      sm: "min-h-11 min-w-11 text-xs whitespace-nowrap pointer-fine:min-h-7",
      text: "min-h-11 whitespace-nowrap pointer-fine:min-h-7",
      icon: "size-11 shrink-0",
      tile: "size-11 pointer-fine:size-8",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

type ButtonStyle = VariantProps<typeof variants>;

export type ButtonVariant = NonNullable<ButtonStyle["variant"]>;

export function buttonVariants({ className, ...style }: ButtonStyle & { className?: string } = {}) {
  return cn(variants(style), className);
}

export type ButtonProps = Omit<ButtonPrimitive.Props, "className"> & ButtonStyle & { className?: string };

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <ButtonPrimitive data-slot="button" className={buttonVariants({ variant, size, className })} {...props} />;
}
