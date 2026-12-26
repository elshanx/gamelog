"use server";

import { requestPasswordReset } from "@/lib/account";
import { ApiError } from "@/lib/api";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { parseResetRequest } from "@/lib/validation";

export async function forgotPasswordAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseResetRequest(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await requestPasswordReset(parsed.value.email);
  } catch (error) {
    if (error instanceof ApiError && error.code === "reset_unavailable") return failedForm(error.message, formData);
    return toFormState(error, formData);
  }
  return { error: null, saved: true };
}
