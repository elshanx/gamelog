import type { FormFieldSpec } from "@/components/fields-form";
import { Bar, Loading } from "@/components/skeleton";

export function AuthSkeleton({ fields }: { fields: FormFieldSpec[] }) {
  return (
    <Loading>
      <div className="mx-auto grid max-w-96 gap-5">
        <div className="space-y-1 border-b border-rule pb-3">
          <Bar className="h-7 w-24" />
          <Bar className="h-5 w-56" />
        </div>
        <div className="grid gap-4">
          {fields.map(({ name, hint }) => (
            <div key={name} className="space-y-1.5">
              <Bar className="h-5 w-28" />
              <Bar className="h-11 pointer-fine:h-9" />
              {hint && <p className="rounded-field bg-tint text-sm text-transparent">{hint}</p>}
            </div>
          ))}
          <Bar className="h-11 pointer-fine:h-9" />
        </div>
        <Bar className="h-11 w-40" />
      </div>
    </Loading>
  );
}
