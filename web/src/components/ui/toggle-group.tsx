"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn } from "cn";
import { segmentClass, segmentGroupClass } from "@/components/ui/segment";

export function ToggleGroup<Value extends string>({ className, ...props }: ToggleGroupPrimitive.Props<Value> & { className?: string }) {
  return <ToggleGroupPrimitive data-slot="toggle-group" className={cn(segmentGroupClass, className)} {...props} />;
}

export function ToggleGroupItem({ className, ...props }: TogglePrimitive.Props<string> & { className?: string }) {
  return <TogglePrimitive data-slot="toggle-group-item" className={cn(segmentClass, className)} {...props} />;
}
