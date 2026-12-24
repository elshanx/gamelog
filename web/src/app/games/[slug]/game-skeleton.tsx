import { Bar, Loading } from "@/components/skeleton";

export function GameSkeleton() {
  return (
    <Loading>
      <div className="game-top gutter">
        <Bar className="h-11 w-24 rounded-full" />
        <Bar className="mt-4 h-14 w-4/5 max-w-2xl md:h-22 max-md:mt-24" />
        <Bar className="mt-4 h-5 w-96 max-w-full" />
        <div className="game-stage">
          <div className="log-panel">
            <Bar className="h-8 w-32" />
            <div className="grid grid-cols-3 gap-2">
              <Bar className="h-14" />
              <Bar className="h-14" />
              <Bar className="h-14" />
            </div>
            <Bar className="h-14 w-4/5" />
            <Bar className="h-24" />
            <Bar className="h-13 rounded-full" />
          </div>
          <div className="case-slot">
            <Bar className="case-ghost" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
