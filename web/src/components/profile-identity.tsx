import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { longestWordLength } from "@/lib/format";
import type { PublicUser } from "@/lib/social";

type ProfileIdentityProps = {
  user: Pick<PublicUser, "displayName" | "username" | "avatarUrl" | "bio">;
  heading?: "h1" | "p";
};

export function ProfileIdentity({ user: { displayName, username, avatarUrl, bio }, heading: Name = "h1" }: ProfileIdentityProps) {
  return (
    <>
      <div className="flex w-full min-w-0 items-center gap-4 sm:gap-5">
        <Avatar name={displayName} src={avatarUrl} size="xl" className="shadow-[0_18px_40px_-16px_#000] ring-4" />
        <div className="@container min-w-0 flex-1">
          <Name className="display who-name" style={{ "--word": longestWordLength(displayName) } as CSSProperties}>
            {displayName}
          </Name>
          <p className="wrap-anywhere text-mute">@{username}</p>
        </div>
      </div>
      {bio && <p className="max-w-[34ch] text-lg wrap-anywhere whitespace-pre-line">{bio}</p>}
    </>
  );
}
