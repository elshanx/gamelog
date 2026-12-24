"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";
import { MAX_FAVOURITES } from "@/lib/favourites";
import { redirectOnExpiredSession } from "@/lib/session";
import { saveFavourites, setFollow } from "@/lib/social";
import { assertSlugs, assertText, MAX_USERNAME_LENGTH } from "@/lib/validation";

export async function followAction(username: string, following: boolean): Promise<void> {
  await redirectOnExpiredSession(() =>
    setFollow(assertText(username, "username", MAX_USERNAME_LENGTH), following === true),
  );
  revalidatePath("/", "layout");
}

export async function saveFavouritesAction(slugs: string[]): Promise<string | null> {
  const checked = assertSlugs(slugs, MAX_FAVOURITES);
  try {
    await saveFavourites(checked);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return "Your session has ended. Log in in another tab, then press Save again.";
    }
    return "Couldn’t save. Your picks are still here, so try again.";
  }
  revalidatePath("/", "layout");
  return null;
}
