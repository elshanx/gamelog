import { buttonClass } from "@/components/class-names";
import { ProfileIdentity } from "@/components/profile-identity";
import { ReportButton } from "@/components/report-button";
import { UnblockButton } from "@/components/unblock-button";
import type { PublicUser } from "@/lib/social";

export function BlockedProfile({ user }: { user: PublicUser }) {
  return (
    <div className="page-width py-5">
      <ProfileIdentity user={{ ...user, bio: "" }}>
        <p className="mt-2 max-w-[60ch] text-mute">You blocked this player, so you do not see each other’s logs or reviews.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <UnblockButton username={user.username} name={user.displayName} />
          <ReportButton target={{ kind: "profile", username: user.username }} name={user.displayName} triggerClass={buttonClass("quiet")} />
        </div>
      </ProfileIdentity>
    </div>
  );
}
