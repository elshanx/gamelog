import { Bar, Loading } from "@/components/skeleton";
import { EmptyLedge } from "@/components/empty-ledge";

const CASES = ["a", "b", "c", "d"];

export function ProfileSkeleton() {
  return (
    <Loading>
      <div className="profile">
        <div className="profile-head gutter">
          <div className="who">
            <div className="flex items-center gap-4">
              <Bar className="size-18 rounded-full! sm:size-23" />
              <Bar className="h-12 w-48" />
            </div>
            <Bar className="h-14 w-full" />
            <Bar className="h-12 w-3/4" />
            <Bar className="h-11 w-36 rounded-full!" />
          </div>
          <div className="favourites">
            <ul>
              {CASES.map((item) => (
                <li key={item} className="fav-slot" />
              ))}
            </ul>
          </div>
        </div>
        <div className="profile-body gutter">
          <EmptyLedge />
        </div>
      </div>
    </Loading>
  );
}
