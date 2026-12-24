"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth";
import { redirectOnExpiredSession } from "@/lib/session";
import { setLike } from "@/lib/social";
import { assertLogId } from "@/lib/validation";

export async function logoutAction(): Promise<void> {
  await logout();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function likeLogAction(logId: number, liked: boolean, returnTo?: string): Promise<void> {
  await redirectOnExpiredSession(() => setLike(assertLogId(logId), liked === true), returnTo);
  revalidatePath("/", "layout");
}
