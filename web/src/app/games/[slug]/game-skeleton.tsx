import { Bar, Loading } from "@/components/skeleton";

export function GameSkeleton() {
  return (
    <Loading>
      <div className="page-width pb-12">
        <Bar className="-mx-4 h-32 rounded-none! [mask-image:linear-gradient(#000_45%,transparent)] sm:-mx-6 md:h-55" />
        <div className="relative mt-3 grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-4 md:-mt-22 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-x-8">
          <Bar className="aspect-[3/4] w-full" />
          <div className="space-y-3">
            <Bar className="h-8 w-3/4" />
            <Bar className="h-4 w-1/2" />
          </div>
          <div className="col-span-2 space-y-2 md:col-span-1">
            <Bar className="h-11 w-full" />
            <Bar className="h-11 w-full" />
            <Bar className="h-18 w-full" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
