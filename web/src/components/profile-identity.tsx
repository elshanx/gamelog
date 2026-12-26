import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import { ClampedText } from "@/components/clamped-text";
import type { PublicUser } from "@/lib/social";

type ProfileIdentityProps = {
  user: Pick<PublicUser, "displayName" | "username" | "avatarUrl" | "bio">;
  heading?: "h1" | "p";
  children?: ReactNode;
};

export function ProfileIdentity({ user: { displayName, username, avatarUrl, bio }, heading: Name = "h1", children }: ProfileIdentityProps) {
  return (
    <div className="flex min-w-0 items-start gap-4">
      <Avatar name={displayName} src={avatarUrl} size="xl" />
      <div className="min-w-0 flex-1">
        <Name className="overflow-clip text-xl font-bold wrap-anywhere">
          <bdi>{displayName}</bdi>
        </Name>
        <p className="wrap-anywhere text-mute slashed-zero">@{username}</p>
        {bio && (
          <div className="mt-1 max-w-[60ch] text-soft">
            <ClampedText key={bio} text={bio} clamp="line-clamp-6" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
