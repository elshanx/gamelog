import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { authHref } from "@/lib/return-path";

export async function redirectOnExpiredSession<T>(request: () => Promise<T>, returnTo?: string): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(authHref("/login", returnTo));
    throw error;
  }
}
