import type { ReactNode } from "react";

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="condensed text-4xl wrap-anywhere sm:text-5xl">{children}</h1>;
}
