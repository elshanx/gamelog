import "server-only";
import { ApiError } from "@/lib/api";

const KEPT_FIELDS = ["login", "username", "email", "displayName", "bio", "status", "rating", "review"];

export type FormState = { error: string | null; values?: Record<string, string> };

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

export function failedForm(error: string, formData: FormData): FormState {
  const entries = KEPT_FIELDS.flatMap((name) => {
    const value = formData.get(name);
    return typeof value === "string" ? [[name, value]] : [];
  });
  return { error, values: Object.fromEntries(entries) };
}

export function toFormState(error: unknown, formData: FormData): FormState {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return failedForm(error.message, formData);
  }
  throw error;
}
