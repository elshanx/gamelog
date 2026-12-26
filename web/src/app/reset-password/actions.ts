"use server";

import { revalidatePath } from "next/cache";
import { resetPassword } from "@/lib/account";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { parsePasswordReset } from "@/lib/validation";

export async function resetPasswordAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parsePasswordReset(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await resetPassword(parsed.value);
  } catch (error) {
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null, saved: true };
}
