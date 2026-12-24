import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { buttonClass } from "@/components/class-names";
import { SubmitButton } from "@/components/submit-button";
import { longestWordLength } from "@/lib/format";
import { formatHearts } from "@/lib/log";
import type { Library, Profile } from "@/lib/social";
import { followAction } from "./actions";

type ProfileHeaderProps = { profile: Profile; library: Library; own: boolean; canFollow: boolean };

const noun = (count: number, word: string) => (count === 1 ? word : `${word}s`);

function Counts({ profile: { followerCount, followingCount }, library }: { profile: Profile; library: Library }) {
  const { played, playing, backlog, averageRating } = library;
  return (
    <p className="max-w-[40ch] text-mute tabular-nums [&_b]:text-ink">
      <b>{played.total}</b> {noun(played.total, "game")} finished, <b>{playing.total || "nothing"}</b> on the go,{" "}
      <b>{backlog.total || "nothing"}</b> waiting.{" "}
      {averageRating !== null && (
        <>
          Ratings average <b>{formatHearts(averageRating)}</b> of 5 hearts.{" "}
        </>
      )}
      <b>{followerCount}</b> {noun(followerCount, "follower")}, <b>{followingCount}</b> following.
    </p>
  );
}

function FollowButton({ username, name, following }: { username: string; name: string; following: boolean }) {
  return (
    <form action={followAction.bind(null, username, !following)}>
      <SubmitButton
        variant={following ? "secondary" : "primary"}
        pendingLabel="Saving"
        label={`${following ? "Unfollow" : "Follow"} ${name}`}
      >
        {following ? (
          <span className="inline-flex min-w-28 items-center justify-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth={2.4}>
              <path d="M2.5 8.5 6 12l7.5-8" />
            </svg>
            Following
          </span>
        ) : (
          <span className="min-w-28">Follow</span>
        )}
      </SubmitButton>
    </form>
  );
}

export function ProfileHeader({ profile, library, own, canFollow }: ProfileHeaderProps) {
  const { user, viewerFollows } = profile;
  return (
    <header className="who pool">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <Avatar name={user.displayName} src={user.avatarUrl} size="xl" className="shadow-[0_18px_40px_-16px_#000] ring-4" />
        <div className="min-w-0">
          <h1 className="display who-name" data-long={longestWordLength(user.displayName) > 14 || undefined}>
            {user.displayName}
          </h1>
          <p className="wrap-anywhere text-mute">@{user.username}</p>
        </div>
      </div>
      {user.bio && <p className="max-w-[34ch] text-lg wrap-anywhere whitespace-pre-line">{user.bio}</p>}
      <Counts profile={profile} library={library} />
      {canFollow && <FollowButton username={user.username} name={user.displayName} following={viewerFollows} />}
      {own && (
        <Link href="/settings" className={buttonClass("secondary")}>
          Edit profile
        </Link>
      )}
    </header>
  );
}
