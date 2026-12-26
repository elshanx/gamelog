import { Section } from "@/components/section";
import { Bar, Loading } from "@/components/skeleton";
import { SettingsGrid } from "./settings-grid";

export function SettingsSkeleton() {
  return (
    <Loading>
      <SettingsGrid
        profile={
          <>
          <Section title="Photo">
            <div className="flex gap-4">
              <Bar className="size-18 rounded-full!" />
              <div className="grow space-y-2">
                <Bar className="h-11 pointer-fine:h-9" />
                <Bar className="h-11 w-32 pointer-fine:h-9" />
              </div>
            </div>
          </Section>
          <Section title="Profile">
            <div className="space-y-4">
              {["h-11 pointer-fine:h-9", "h-25.5"].map((height) => (
                <div key={height} className="space-y-1.5">
                  <Bar className="h-5 w-28" />
                  <Bar className={height} />
                  <Bar className="h-5 w-32" />
                </div>
              ))}
              <Bar className="h-11 sm:w-28 pointer-fine:h-9" />
            </div>
          </Section>
          </>
        }
        preview={
          <Section title="Preview">
            <div className="flex gap-4">
              <Bar className="size-18 rounded-full!" />
              <div className="grow space-y-1.5">
                <Bar className="h-6 w-40" />
                <Bar className="h-5 w-24" />
                <Bar className="h-5 max-w-72" />
              </div>
            </div>
          </Section>
        }
        account={
          <Section title="Password">
            <div className="space-y-4">
              {["current", "new"].map((field) => (
                <div key={field} className="space-y-1.5">
                  <Bar className="h-5 w-28" />
                  <Bar className="h-11 pointer-fine:h-9" />
                </div>
              ))}
              <Bar className="h-11 sm:w-40 pointer-fine:h-9" />
            </div>
          </Section>
        }
        favourites={
          <Section title="Favourites">
            <div className="space-y-2">
              <Bar className="h-5 max-w-72" />
              <Bar className="h-11 w-48 pointer-fine:h-9" />
            </div>
          </Section>
        }
      />
    </Loading>
  );
}
