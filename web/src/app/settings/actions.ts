"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { SESSION_ENDED } from "@/lib/session";
import { updateProfile } from "@/lib/social";
import { parseProfileInput } from "@/lib/validation";

export async function updateProfileAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseProfileInput(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await updateProfile(parsed.value);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return failedForm(SESSION_ENDED, formData);
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null, saved: true, values: parsed.value };
}
