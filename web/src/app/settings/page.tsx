import type { Metadata } from "next";
import { Suspense } from "react";
import { FavouriteCases } from "@/components/favourite-cases";
import { GameRoom } from "@/components/game-room";
import { requireUser } from "@/lib/auth";
import { leadGame } from "@/lib/shelf";
import { getLibrary, getProfile } from "@/lib/social";
import { updateProfileAction } from "./actions";
import { FavouritesLink } from "./favourites-link";
import { SettingsForm } from "./settings-form";
import { SettingsSkeleton } from "./settings-skeleton";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  const user = await requireUser();
  const [profile, library] = await Promise.all([getProfile(user.username), getLibrary(user.username)]);
  const favourites = profile?.favourites ?? [];
  const hasGames = library !== null && library.played.total + library.playing.total + library.backlog.total > 0;
  return (
    <>
      <GameRoom game={leadGame(favourites, library)} />
      <SettingsForm
        key={user.username}
        action={updateProfileAction}
        user={user}
        favourites={
          (hasGames || favourites.length > 0) && (
            <div inert className="favourites">
              <FavouriteCases games={favourites} />
            </div>
          )
        }
        aside={<FavouritesLink username={user.username} hasGames={hasGames} />}
      />
    </>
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
