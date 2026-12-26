import type { Metadata } from "next";
import { Suspense } from "react";
import { FavouriteCovers } from "@/components/favourite-covers";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/social";
import { AccountForms } from "./account-forms";
import { updateProfileAction } from "./actions";
import { AvatarForm } from "./avatar-form";
import { BlockedPlayers } from "./blocked-players";
import { FavouritesLink } from "./favourites-link";
import { SettingsForm } from "./settings-form";
import { SettingsSkeleton } from "./settings-skeleton";

export const metadata: Metadata = {
  title: "Settings",
  description: "Change your photo, profile, password and account.",
  robots: { index: false },
};

async function Settings() {
  const user = await requireUser();
  const profile = await getProfile(user.username);
  const favourites = profile?.favourites ?? [];
  const hasGames = (profile?.logCount ?? 0) > 0;
  return (
    <SettingsForm
      key={user.username}
      action={updateProfileAction}
      user={user}
      favourites={
        favourites.length > 0 && (
          <div inert>
            <FavouriteCovers games={favourites} />
          </div>
        )
      }
      aside={<FavouritesLink username={user.username} hasGames={hasGames} />}
      photo={<AvatarForm user={user} />}
      account={
        <>
          <BlockedPlayers />
          <AccountForms />
        </>
      }
    />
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
