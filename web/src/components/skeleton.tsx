import type { ReactNode } from "react";

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export function Bar({ className }: { className: string }) {
  return <div className={`rounded-field bg-tint ${className}`} />;
}
