import Link from "next/link";
import type { ReactNode } from "react";
import { BlockButton } from "@/components/block-button";
import { buttonClass } from "@/components/class-names";
import { ProfileIdentity } from "@/components/profile-identity";
import { ReportButton } from "@/components/report-button";
import { plural } from "@/lib/format";
import { authHref } from "@/lib/return-path";
import { profilePath } from "@/lib/params";
import type { Profile } from "@/lib/social";
import { FollowButton } from "./follow-button";

type ProfileHeaderProps = { profile: Profile; viewerId: number | undefined; children: ReactNode };

function ProfileAction({ profile, viewerId }: Omit<ProfileHeaderProps, "children">) {
  const { user, viewerFollows } = profile;
  if (viewerId === user.id) {
    return (
      <Link href="/settings" className={buttonClass("secondary")}>
        Edit profile
      </Link>
    );
  }
  if (viewerId === undefined) {
    return (
      <Link href={authHref("/login", profilePath(user.username))} className={buttonClass("primary")}>
        Follow
      </Link>
    );
  }
  return (
    <>
      <FollowButton username={user.username} name={user.displayName} following={viewerFollows} />
      <BlockButton username={user.username} name={user.displayName} />
      <ReportButton target={{ kind: "profile", username: user.username }} name={user.displayName} triggerClass={buttonClass("quiet")} />
    </>
  );
}

export function ProfileHeader({ profile, viewerId, children }: ProfileHeaderProps) {
  const { user, playedCount, playingCount, backlogCount, followerCount, followingCount } = profile;
  const counts = [
    `${playedCount} played`,
    `${playingCount} playing`,
    `${backlogCount} backlog`,
    plural(followerCount, "follower"),
    `${followingCount} following`,
  ];
  return (
    <header className="flex flex-col gap-4 py-5 md:flex-row md:items-start md:justify-between md:gap-8">
      <ProfileIdentity user={user}>
        <p className="mt-1.5 text-mute tabular-nums">{counts.join(" · ")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ProfileAction profile={profile} viewerId={viewerId} />
        </div>
      </ProfileIdentity>
      {children}
    </header>
  );
}
