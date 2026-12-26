import { cn } from "cn";

export function Skeleton({ className }: { className?: string }) {
  return <div data-slot="skeleton" className={cn("rounded-md bg-accent", className)} />;
}
