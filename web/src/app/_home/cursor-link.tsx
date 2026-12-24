"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/class-names";

export function CursorLink({ cursor, children }: { cursor: string | null; children: ReactNode }) {
  const params = new URLSearchParams(useSearchParams());
  if (cursor) params.set("cursor", cursor);
  else params.delete("cursor");
  const query = params.toString();
  return (
    <Link href={`/${query ? `?${query}` : ""}#latest`} className={buttonClass("secondary")}>
      {children}
    </Link>
  );
}
