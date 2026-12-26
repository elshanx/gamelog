import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TileSkeleton } from "@/components/row-skeletons";
import { TabBar } from "@/components/tab-bar";
import { getCurrentUser } from "@/lib/api";
import { pickableGames } from "@/lib/favourites";
import { LOG_STATUSES, STATUS_LABEL } from "@/lib/log";
import { getLibrary, getProfile, type Profile } from "@/lib/social";
import { DiaryView } from "./diary-view";
import { Favourites } from "./favourites";
import { LibraryView } from "./library-view";
import { ProfileHeader } from "./profile-header";
import { parseView, profileHref, profileMetadata, type ProfileQuery, type ProfileView } from "./profile-info";
import { LibrarySkeleton, ProfileSkeleton } from "./profile-skeleton";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<ProfileQuery> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  return profile ? profileMetadata(profile) : { title: "Page not found" };
}

async function loadPickable(username: string) {
  const library = await getLibrary(username);
  return library ? pickableGames(LOG_STATUSES.flatMap((status) => library[status].items)) : [];
}

function profileTabs({ user, playedCount, playingCount, backlogCount }: Profile, current: ProfileView["tab"]) {
  const counts = { played: playedCount, playing: playingCount, backlog: backlogCount };
  const statuses = LOG_STATUSES.map((tab) => ({
    href: profileHref(user.username, { tab, sort: "recent", rating: null, page: 1 }),
    label: STATUS_LABEL[tab],
    current: tab === current,
    count: counts[tab],
  }));
  const diary = { href: profileHref(user.username, { tab: "diary", cursor: undefined }), label: "Diary" };
  return [...statuses, { ...diary, current: current === "diary" }];
}

async function ProfileScreen({ params, searchParams }: Props) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const [viewer, profile] = await Promise.all([getCurrentUser(), getProfile(username)]);
  if (!profile) notFound();

  const { user, favourites } = profile;
  const own = viewer?.id === user.id;
  const view = parseView(query);
  const pickable = own ? await loadPickable(user.username) : [];
  return (
    <div className="page-width pb-12">
      <ProfileHeader profile={profile} viewerId={viewer?.id}>
        <Favourites games={favourites} own={own} pickable={pickable} />
      </ProfileHeader>
      <TabBar label="Library" tabs={profileTabs(profile, view.tab)} />
      <Suspense key={view.tab} fallback={view.tab === "diary" ? <TileSkeleton /> : <LibrarySkeleton />}>
        {view.tab === "diary" ? (
          <DiaryView username={user.username} cursor={view.cursor} canLike={viewer !== null && !own} own={own} />
        ) : (
          <LibraryView username={user.username} view={view} own={own} signedIn={viewer !== null} />
        )}
      </Suspense>
    </div>
  );
}

export default function ProfilePage(props: Props) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileScreen {...props} />
    </Suspense>
  );
}
