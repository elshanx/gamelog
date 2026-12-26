import "server-only";
import { cookies } from "next/headers";
import { api, apiWithHeaders, type User } from "@/lib/api";
import { SESSION_COOKIE, startSession } from "@/lib/auth";
import type { components } from "@/lib/api-types.gen";

export type PasswordResetInput = components["schemas"]["PasswordResetInput"];

export type PasswordChangeInput = components["schemas"]["PasswordChangeInput"];

export function requestPasswordReset(email: string): Promise<void> {
  return api("/v1/auth/password-reset", { method: "POST", body: JSON.stringify({ email }) });
}

export function resetPassword(input: PasswordResetInput): Promise<void> {
  return api("/v1/auth/password-reset/confirm", { method: "POST", body: JSON.stringify(input) });
}

export async function changePassword(input: PasswordChangeInput): Promise<void> {
  const { headers } = await apiWithHeaders<User>("/v1/me/password", { method: "PUT", body: JSON.stringify(input) });
  await startSession(headers);
}

export async function deleteAccount(password: string): Promise<void> {
  await api("/v1/me", { method: "DELETE", body: JSON.stringify({ password }) });
  (await cookies()).delete(SESSION_COOKIE);
}

export function uploadAvatar(image: File): Promise<User> {
  return api("/v1/me/avatar", { method: "PUT", body: image, headers: { "Content-Type": image.type || "application/octet-stream" } });
}

export function removeAvatar(): Promise<User> {
  return api("/v1/me/avatar", { method: "DELETE" });
}
