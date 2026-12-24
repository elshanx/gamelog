import type { ReactNode } from "react";
import { PageTitle } from "@/components/page-title";

export function NarrowColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page-frame">
      <div className="mx-auto max-w-sm space-y-6">
        <PageTitle>{title}</PageTitle>
        {children}
      </div>
    </div>
  );
}
