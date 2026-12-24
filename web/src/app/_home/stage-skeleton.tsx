import { Bar, Loading } from "@/components/skeleton";

const TILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function StageSkeleton() {
  return (
    <Loading>
      <div className="stage">
        <div className="hero gutter">
          <Bar className="h-20 w-[min(34rem,80vw)] sm:h-24" />
          <Bar className="h-11 w-72 max-w-full" />
          <Bar className="h-14 w-[min(37rem,86vw)]" />
          <Bar className="h-13 w-56 rounded-full!" />
        </div>
        <div className="gutter">
          <Bar className="h-11 w-80 max-w-full rounded-full!" />
        </div>
        <div className="rail">
          {TILES.map((tile) => (
            <span key={tile} className="tile empty-tile" />
          ))}
        </div>
      </div>
    </Loading>
  );
}
