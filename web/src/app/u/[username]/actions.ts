"use server";

import { revalidatePath } from "next/cache";
import { redirectOnExpiredSession } from "@/lib/session";
import { setFollow } from "@/lib/social";
import { assertText, MAX_USERNAME_LENGTH } from "@/lib/validation";

export async function followAction(username: string, following: boolean): Promise<void> {
  await redirectOnExpiredSession(() =>
    setFollow(assertText(username, "username", MAX_USERNAME_LENGTH), following === true),
  );
  revalidatePath("/", "layout");
}
