import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/social";
import { AccountForms } from "./account-forms";
import { updateProfileAction } from "./actions";
import { AvatarForm } from "./avatar-form";
import { BlockedPlayers } from "./blocked-players";
import { FavouritesLink } from "./favourites-link";
import { SettingsForm } from "./settings-form";
import { SettingsFrame } from "./settings-frame";
import { SettingsRow } from "./settings-row";
import { SettingsSkeleton } from "./settings-skeleton";

export const metadata: Metadata = {
  title: "Settings",
  description: "Change your photo, profile, password and account.",
  robots: { index: false },
};

async function Settings() {
  const user = await requireUser();
  const profile = await getProfile(user.username);
  return (
    <SettingsFrame>
      <SettingsRow title="Photo" hint="Shown next to your logs and reviews.">
        <AvatarForm user={user} />
      </SettingsRow>
      <SettingsForm key={user.username} action={updateProfileAction} user={user} />
      <FavouritesLink username={user.username} hasGames={(profile?.logCount ?? 0) > 0} games={profile?.favourites ?? []} />
      <BlockedPlayers />
      <AccountForms />
    </SettingsFrame>
  );
}

export default function SettingsPage() {
  return (
    <div className="page-frame">
      <Suspense fallback={<SettingsSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}
