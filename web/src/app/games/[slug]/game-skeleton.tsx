import { Loading } from "@/components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function GameSkeleton() {
  return (
    <Loading>
      <div className="page-width pb-12">
        <Skeleton className="-mx-4 h-32 rounded-none fade-down sm:-mx-6 md:h-55" />
        <div className="relative mt-3 grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-4 md:-mt-22 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-x-8">
          <Skeleton className="aspect-[3/4] w-full" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="col-span-2 space-y-2 md:col-span-1">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-18 w-full" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
