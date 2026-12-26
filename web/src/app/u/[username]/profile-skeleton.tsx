import { TileSkeleton } from "@/components/row-skeletons";
import { Bar, Loading } from "@/components/skeleton";

export function ProfileSkeleton() {
  return (
    <div className="page-width pb-12">
      <Loading>
        <div className="flex items-start gap-4 py-5">
          <Bar className="size-18 rounded-full!" />
          <div className="space-y-2">
            <Bar className="h-6 w-40" />
            <Bar className="h-4 w-64" />
            <Bar className="h-9 w-24" />
          </div>
        </div>
      </Loading>
      <TileSkeleton />
    </div>
  );
}
