import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

const alertVariants = cva("rounded-md px-3 py-2", {
  variants: {
    variant: {
      destructive: "flex items-baseline bg-destructive/12 font-semibold text-destructive",
      warning: "bg-card pb-0 ring-1 ring-warning",
    },
  },
  defaultVariants: { variant: "destructive" },
});

export function Alert({ className, variant, ...props }: ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" role="alert" className={cn(alertVariants({ variant }), className)} {...props} />;
}
