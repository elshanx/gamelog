import { PageTitle } from "@/components/page-title";
import { SubmitButton } from "@/components/submit-button";
import { plural } from "@/lib/format";
import type { Profile } from "@/lib/social";
import { followAction } from "./actions";

export function ProfileHeader({ profile, canFollow }: { profile: Profile; canFollow: boolean }) {
  const { user, followerCount, followingCount, logCount, viewerFollows } = profile;
  return (
    <header className="space-y-2">
      <PageTitle>{user.displayName}</PageTitle>
      <p className="text-ink-muted">@{user.username}</p>
      {user.bio && <p className="max-w-[70ch] whitespace-pre-line wrap-anywhere">{user.bio}</p>}
      <p className="tabular-nums">
        {plural(logCount, "log")}, {plural(followerCount, "follower")}, {followingCount} following
      </p>
      {canFollow && (
        <form action={followAction.bind(null, user.username, !viewerFollows)}>
          <SubmitButton variant={viewerFollows ? "secondary" : "primary"} pendingLabel="Saving">
            {viewerFollows ? "Following" : "Follow"}
          </SubmitButton>
        </form>
      )}
    </header>
  );
}
