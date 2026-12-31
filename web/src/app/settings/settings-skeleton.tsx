import { Loading } from "@/components/skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsFrame } from "./settings-frame";
import { SettingsRow } from "./settings-row";

const FIELD = "h-11 pointer-fine:h-9";

export function SettingsSkeleton() {
  return (
    <Loading>
      <SettingsFrame>
        <SettingsRow title="Photo">
          <div className="flex gap-5">
            <Skeleton className="size-24 rounded-full" />
            <Skeleton className={`w-32 ${FIELD}`} />
          </div>
        </SettingsRow>
        <SettingsRow title="Profile">
          <div className="space-y-4">
            <Skeleton className={FIELD} />
            <Skeleton className="h-25.5" />
            <Skeleton className={`w-28 ${FIELD}`} />
          </div>
        </SettingsRow>
        <SettingsRow title="Password">
          <div className="space-y-4">
            <Skeleton className={FIELD} />
            <Skeleton className={FIELD} />
          </div>
        </SettingsRow>
      </SettingsFrame>
    </Loading>
  );
}
