import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { authHref } from "@/lib/return-path";

export const SESSION_ENDED = "Your session has ended. Log in in another tab, then press Save again.";

export async function redirectOnExpiredSession<T>(request: () => Promise<T>, returnTo?: string): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      revalidatePath("/", "layout");
      redirect(authHref("/login", returnTo));
    }
    throw error;
  }
}
