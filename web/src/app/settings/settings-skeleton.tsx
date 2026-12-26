import { Section } from "@/components/section";
import { Loading } from "@/components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsGrid } from "./settings-grid";

export function SettingsSkeleton() {
  return (
    <Loading>
      <SettingsGrid
        profile={
          <>
          <Section title="Photo">
            <div className="flex gap-4">
              <Skeleton className="size-18 rounded-full" />
              <div className="grow space-y-2">
                <Skeleton className="h-11 pointer-fine:h-9" />
                <Skeleton className="h-11 w-32 pointer-fine:h-9" />
              </div>
            </div>
          </Section>
          <Section title="Profile">
            <div className="space-y-4">
              {["h-11 pointer-fine:h-9", "h-25.5"].map((height) => (
                <div key={height} className="space-y-1.5">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className={height} />
                  <Skeleton className="h-5 w-32" />
                </div>
              ))}
              <Skeleton className="h-11 sm:w-28 pointer-fine:h-9" />
            </div>
          </Section>
          </>
        }
        preview={
          <Section title="Preview">
            <div className="flex gap-4">
              <Skeleton className="size-18 rounded-full" />
              <div className="grow space-y-1.5">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 max-w-72" />
              </div>
            </div>
          </Section>
        }
        account={
          <Section title="Password">
            <div className="space-y-4">
              {["current", "new"].map((field) => (
                <div key={field} className="space-y-1.5">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-11 pointer-fine:h-9" />
                </div>
              ))}
              <Skeleton className="h-11 sm:w-40 pointer-fine:h-9" />
            </div>
          </Section>
        }
        favourites={
          <Section title="Favourites">
            <div className="space-y-2">
              <Skeleton className="h-5 max-w-72" />
              <Skeleton className="h-11 w-48 pointer-fine:h-9" />
            </div>
          </Section>
        }
      />
    </Loading>
  );
}
