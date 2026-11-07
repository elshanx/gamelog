import "server-only";
import { ApiError } from "@/lib/api";

export type FormState = { error: string | null };

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

export function toFormState(error: unknown): FormState {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return { error: error.message };
  }
  throw error;
}
