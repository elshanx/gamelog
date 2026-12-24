import { Bar, Loading } from "@/components/skeleton";

export function SettingsSkeleton() {
  return (
    <Loading>
      <div className="settings">
        <div className="settings-editor">
          <Bar className="h-12 w-52" />
          <div className="form-panel">
            <Bar className="h-6 w-28" />
            <Bar className="h-12" />
            <Bar className="h-6 w-12" />
            <Bar className="h-28" />
            <Bar className="h-11 rounded-full!" />
          </div>
        </div>
        <div className="settings-preview">
          <Bar className="h-7 w-20 rounded-full!" />
          <div className="who">
            <div className="flex items-center gap-4">
              <Bar className="size-18 rounded-full! sm:size-23" />
              <Bar className="h-12 w-48" />
            </div>
            <Bar className="h-14 w-full" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
