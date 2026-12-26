import { Bar, Loading } from "@/components/skeleton";

export function SettingsSkeleton() {
  return (
    <Loading>
      <div className="max-w-96 space-y-4">
        <Bar className="h-7 w-32" />
        <Bar className="h-5 w-28" />
        <Bar className="h-12" />
        <Bar className="h-5 w-12" />
        <Bar className="h-28" />
        <Bar className="h-11" />
      </div>
    </Loading>
  );
}
