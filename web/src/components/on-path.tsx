"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

type OnPathProps = { path: string; match: ReactNode; other: ReactNode };

function Resolved({ path, match, other }: OnPathProps) {
  return usePathname() === path ? match : other;
}

export function OnPath(props: OnPathProps) {
  return (
    <Suspense fallback={props.other}>
      <Resolved {...props} />
    </Suspense>
  );
}
