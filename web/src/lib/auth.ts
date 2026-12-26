import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, apiWithHeaders, getCurrentUser, type User } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";
import { returnPath } from "@/lib/return-path";

export const SESSION_COOKIE = "session";

export type SignupInput = components["schemas"]["SignupInput"];

export type LoginInput = components["schemas"]["LoginInput"];

type SessionCookie = { value: string; maxAge: number | undefined };

export function parseSessionCookie(setCookies: string[]): SessionCookie | null {
  const header = setCookies.find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`));
  if (!header) return null;

  const [pair, ...attributes] = header.split(";").map((part) => part.trim());
  const value = pair.slice(SESSION_COOKIE.length + 1);
  if (!value) return null;

  const maxAgeAttribute = attributes.find((attribute) => /^max-age=/i.test(attribute));
  const maxAge = maxAgeAttribute ? Number(maxAgeAttribute.split("=")[1]) : undefined;
  return { value, maxAge: Number.isFinite(maxAge) ? maxAge : undefined };
}

export async function startSession(headers: Headers): Promise<void> {
  const session = parseSessionCookie(headers.getSetCookie());
  if (!session) throw new Error("API response is missing the session cookie");

  (await cookies()).set(SESSION_COOKIE, session.value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: session.maxAge,
  });
}

async function authenticate(path: string, input: SignupInput | LoginInput): Promise<User> {
  const { data, headers } = await apiWithHeaders<User>(path, {
    method: "POST",
    body: JSON.stringify(input),
  });
  await startSession(headers);
  return data;
}

export function signup(input: SignupInput): Promise<User> {
  return authenticate("/v1/auth/signup", input);
}

export function login(input: LoginInput): Promise<User> {
  return authenticate("/v1/auth/login", input);
}

export async function logout(): Promise<void> {
  await api("/v1/auth/logout", { method: "POST" });
  (await cookies()).delete(SESSION_COOKIE);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function redirectIfSignedIn(next?: string | null): Promise<void> {
  if (await getCurrentUser()) redirect(returnPath(next) ?? "/");
}
