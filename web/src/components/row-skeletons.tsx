import { Loading } from "@/components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

const TILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

const ROWS = ["a", "b", "c", "d"];

export function TileSkeleton({ className = "mt-8" }: { className?: string }) {
  return (
    <Loading>
      <div className={`${className} grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8`}>
        {TILES.map((tile) => (
          <Skeleton key={tile} className="aspect-[3/4] w-full" />
        ))}
      </div>
    </Loading>
  );
}

export function RowSkeleton() {
  return (
    <Loading>
      <div className="mt-8 space-y-3">
        {ROWS.map((row) => (
          <Skeleton key={row} className="h-16 w-full" />
        ))}
      </div>
    </Loading>
  );
}
