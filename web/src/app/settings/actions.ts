"use server";

import { revalidatePath } from "next/cache";
import { failedForm, type FormState } from "@/lib/form-state";
import { signedInFormState } from "@/lib/session";
import { updateProfile } from "@/lib/social";
import { parseProfileInput } from "@/lib/validation";

export async function updateProfileAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseProfileInput(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await updateProfile(parsed.value);
  } catch (error) {
    return signedInFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null, saved: true, values: parsed.value };
}
