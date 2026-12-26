import { Bar, Loading } from "@/components/skeleton";

export function AuthSkeleton({ fields }: { fields: string[] }) {
  return (
    <Loading>
      <div className="mx-auto max-w-96 space-y-4">
        <Bar className="h-7 w-32" />
        {fields.map((field) => (
          <div key={field} className="space-y-1.5">
            <Bar className="h-5 w-28" />
            <Bar className="h-12" />
          </div>
        ))}
        <Bar className="h-11" />
      </div>
    </Loading>
  );
}
