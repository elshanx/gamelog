import "server-only";
import { ApiError } from "@/lib/api";

const KEPT_FIELDS = ["login", "username", "email", "displayName", "bio", "status", "rating", "review", "reason", "details"];

const UNREACHABLE = "Could not reach the server. What you typed is still here, so try again.";

export type FormState = { error: string | null; values?: Record<string, string>; saved?: boolean };

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

export function failedForm(error: string, formData: FormData): FormState {
  const entries = KEPT_FIELDS.flatMap((name) => {
    const value = formData.get(name);
    return typeof value === "string" ? [[name, value]] : [];
  });
  return { error, values: Object.fromEntries(entries) };
}

function unreachable(error: unknown): boolean {
  if (error instanceof ApiError) return error.status >= 500;
  return error instanceof TypeError && error.message === "fetch failed";
}

export function toFormState(error: unknown, formData: FormData): FormState {
  if (unreachable(error)) return failedForm(UNREACHABLE, formData);
  if (error instanceof ApiError) return failedForm(error.message, formData);
  throw error;
}
