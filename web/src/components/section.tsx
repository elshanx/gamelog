import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="condensed border-t-2 border-ink pt-2 text-2xl">{title}</h2>
      {children}
    </section>
  );
}
