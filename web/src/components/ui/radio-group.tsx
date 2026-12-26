"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";
import { segmentClass } from "@/components/ui/segment";

export const RadioGroup = RadioGroupPrimitive;

type ItemProps = RadioPrimitive.Root.Props & { className?: string };

export function RadioGroupItem({ className, ...props }: ItemProps) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary ring-1 ring-input ring-inset data-checked:bg-primary data-checked:ring-primary",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="size-1.5 rounded-full bg-primary-foreground" />
    </RadioPrimitive.Root>
  );
}

export function RadioGroupSegment({ className, ...props }: ItemProps) {
  return <RadioPrimitive.Root data-slot="radio-group-segment" className={cn(segmentClass, className)} {...props} />;
}
