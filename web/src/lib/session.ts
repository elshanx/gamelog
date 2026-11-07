import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";

export async function redirectOnExpiredSession<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    throw error;
  }
}
