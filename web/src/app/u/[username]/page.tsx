import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/api";
import { pickableGames } from "@/lib/favourites";
import { leadGame } from "@/lib/shelf";
import { getLibrary, getProfile } from "@/lib/social";
import { DiaryView } from "./diary-view";
import { Favourites } from "./favourites";
import { ProfileHeader } from "./profile-header";
import { parseView, profileMetadata, type ProfileQuery } from "./profile-info";
import { ProfileNav } from "./profile-nav";
import { ProfileSkeleton } from "./profile-skeleton";
import { ProfileStage } from "./profile-stage";
import { ShelfView } from "./shelf-view";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<ProfileQuery> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  return profile ? profileMetadata(profile) : { title: "Page not found" };
}

async function ProfileScreen({ params, searchParams }: Props) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const [viewer, profile, library] = await Promise.all([getCurrentUser(), getProfile(username), getLibrary(username)]);
  if (!profile || !library) notFound();

  const { user, favourites } = profile;
  const own = viewer?.id === user.id;
  const visitor = viewer !== null && !own;
  const current = parseView(query);
  const { played, playing, backlog } = library;
  const lead = leadGame(favourites, library);
  const pickable = own ? pickableGames([...played.items, ...playing.items, ...backlog.items]) : [];
  return (
    <ProfileStage key={user.username} lead={lead}>
      <div className="profile">
        <div className="profile-head gutter">
          <ProfileHeader profile={profile} library={library} own={own} canFollow={visitor} />
          <Favourites games={favourites} own={own} pickable={pickable} />
        </div>
        <div className="profile-body">
          <ProfileNav username={user.username} view={current.view} library={library} />
          <div className="mt-8">
            {current.view === "diary" ? (
              <DiaryView username={user.username} status={current.status} cursor={current.cursor} canLike={visitor} own={own} />
            ) : (
              <ShelfView username={user.username} name={user.displayName} own={own} library={library} sort={current.sort} />
            )}
          </div>
        </div>
      </div>
    </ProfileStage>
  );
}

export default function ProfilePage(props: Props) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileScreen {...props} />
    </Suspense>
  );
}
