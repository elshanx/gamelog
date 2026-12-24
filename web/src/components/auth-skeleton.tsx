import { Bar, Loading } from "@/components/skeleton";

export function AuthSkeleton({ fields }: { fields: string[] }) {
  return (
    <Loading>
      <div className="auth">
        <div className="auth-column">
          <Bar className="h-14 w-48" />
          <Bar className="h-7 w-64 max-w-full" />
          <div className="form-panel">
            {fields.map((field) => (
              <div key={field} className="space-y-1.5">
                <Bar className="h-6 w-28" />
                <Bar className="h-12" />
              </div>
            ))}
            <Bar className="h-11 rounded-full!" />
          </div>
        </div>
        <div className="auth-case">
          <Bar className="case-ghost" />
        </div>
      </div>
    </Loading>
  );
}
