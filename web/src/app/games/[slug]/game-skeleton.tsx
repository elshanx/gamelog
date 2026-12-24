import { Bar, FormSkeleton, Loading } from "@/components/skeleton";

export function GameSkeleton() {
  return (
    <div className="page-frame grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)_20.5rem]">
      <div className="lg:col-start-2 lg:row-start-1">
        <Loading>
          <div className="space-y-4">
            <Bar className="h-12 w-3/4" />
            <Bar className="h-20 w-44" />
            <Bar className="h-36" />
          </div>
        </Loading>
      </div>
      <div className="w-full max-w-md lg:col-start-3 lg:row-start-1">
        <FormSkeleton fields={["status", "rating", "review"]} />
      </div>
      <div className="lg:col-start-1 lg:row-start-1">
        <Loading>
          <Bar className="aspect-[264/374] w-24 sm:w-32 lg:w-full" />
        </Loading>
      </div>
    </div>
  );
}
