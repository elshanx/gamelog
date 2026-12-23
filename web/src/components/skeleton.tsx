import type { ReactNode } from "react";

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export function Bar({ className }: { className: string }) {
  return <div className={`bg-rule/50 ${className}`} />;
}

export function EntrySkeletons() {
  return (
    <Loading>
      <div className="mx-auto max-w-3xl space-y-4">
        <Bar className="h-10 w-40 sm:h-12" />
        <div className="divide-y divide-rule border-t-2 border-rule">
          {["first", "second", "third"].map((row) => (
            <div key={row} className="flex gap-3 py-4 sm:gap-4">
              <Bar className="aspect-[264/374] w-12 self-start sm:w-16" />
              <div className="flex-1 space-y-2">
                <Bar className="h-6 w-1/2" />
                <Bar className="h-4 w-1/3" />
                <Bar className="h-11 w-24" />
              </div>
              <Bar className="size-14" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function FormSkeleton({ fields }: { fields: string[] }) {
  return (
    <Loading>
      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field} className="space-y-1">
            <Bar className="h-6 w-24" />
            <Bar className="h-11" />
          </div>
        ))}
        <Bar className="h-11 w-24" />
      </div>
    </Loading>
  );
}
