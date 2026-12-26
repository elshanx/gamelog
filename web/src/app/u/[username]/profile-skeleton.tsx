import type { ReactNode } from "react";
import { RowSkeleton, TileSkeleton } from "@/components/row-skeletons";
import { Loading } from "@/components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

const TABS = ["played", "playing", "backlog", "diary"];

export function LibrarySkeleton() {
  return (
    <div className="pt-3">
      <div aria-hidden="true" className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-5 w-16" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-36 pointer-fine:h-9" />
          <Skeleton className="h-11 w-28 pointer-fine:h-9" />
        </div>
      </div>
      <TileSkeleton className="" />
    </div>
  );
}

export function TabSkeleton({ tab }: { tab?: string | string[] }) {
  if (tab !== "diary") return <LibrarySkeleton />;
  return (
    <div className="max-w-[50rem]">
      <RowSkeleton />
    </div>
  );
}

export function ProfileSkeleton({ children }: { children?: ReactNode }) {
  return (
    <div className="page-width pb-12">
      <Loading>
        <div className="flex items-start gap-4 py-5">
          <Skeleton className="size-18 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 max-w-96 md:h-5" />
            <Skeleton className="h-10 max-w-80 md:h-5" />
            <Skeleton className="h-11 w-24 pointer-fine:h-9" />
          </div>
        </div>
        <div className="flex h-11.25 items-center gap-5 border-b border-rule">
          {TABS.map((tab) => (
            <Skeleton key={tab} className="h-5 w-14" />
          ))}
        </div>
      </Loading>
      {children}
    </div>
  );
}
