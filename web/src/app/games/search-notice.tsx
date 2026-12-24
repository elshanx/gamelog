import type { ReactNode } from "react";
import { EmptyLedge } from "@/components/empty-ledge";

export function SearchNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="find-notice page-width">
      <h2 className="display text-3xl wrap-anywhere sm:text-4xl">{title}</h2>
      <div className="mt-3 mb-8 max-w-[34rem] space-y-4 text-lg text-mute">{children}</div>
      <EmptyLedge />
    </div>
  );
}
