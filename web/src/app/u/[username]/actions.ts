"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";
import { MAX_FAVOURITES } from "@/lib/favourites";
import { profilePath } from "@/lib/params";
import { redirectOnExpiredSession, SESSION_ENDED } from "@/lib/session";
import { getMyGames, saveFavourites, setFollow, type GamePage } from "@/lib/social";
import { assertSlugs, assertText, MAX_QUERY_LENGTH, MAX_USERNAME_LENGTH } from "@/lib/validation";

export async function followAction(username: string, following: boolean): Promise<void> {
  const valid = assertText(username, "username", MAX_USERNAME_LENGTH);
  await redirectOnExpiredSession(() => setFollow(valid, following === true), profilePath(valid));
  revalidatePath("/", "layout");
}

export async function saveFavouritesAction(slugs: string[]): Promise<string | null> {
  const checked = assertSlugs(slugs, MAX_FAVOURITES);
  try {
    await saveFavourites(checked);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return SESSION_ENDED;
    }
    return "Couldn’t save. Your picks are still here, so try again.";
  }
  revalidatePath("/", "layout");
  return null;
}

export async function searchMyGamesAction(query: string, page: number): Promise<GamePage | null> {
  if (typeof query !== "string" || query.length > MAX_QUERY_LENGTH || !Number.isSafeInteger(page) || page < 1) return null;
  try {
    return await getMyGames(query, page);
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}
