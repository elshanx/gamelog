import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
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
        <Name className="text-xl font-bold wrap-anywhere">{displayName}</Name>
        <p className="wrap-anywhere text-mute">@{username}</p>
        {bio && <p className="mt-1 max-w-[60ch] wrap-anywhere whitespace-pre-line text-soft">{bio}</p>}
        {children}
      </div>
    </div>
  );
}
