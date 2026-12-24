import { Bar, Loading } from "@/components/skeleton";

const SLOTS = ["a", "b", "c", "d", "e", "f"];

export function SearchSkeleton() {
  return (
    <Loading>
      <div className="find-hero page-width">
        <Bar className="h-14 w-[min(30rem,80%)]" />
        <Bar className="h-11 w-36 rounded-full!" />
      </div>
      <div className="find-body">
        <div className="page-width">
          <Bar className="mb-4 h-8 w-48" />
          <ul className="find-grid">
            {SLOTS.map((slot) => (
              <li key={slot} className="find-game">
                <span className="find-stand">
                  <Bar className="find-ghost" />
                </span>
                <Bar className="h-5 w-3/4" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Loading>
  );
}
