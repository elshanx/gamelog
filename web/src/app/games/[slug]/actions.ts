"use server";

import { revalidatePath } from "next/cache";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { redirectOnExpiredSession } from "@/lib/session";
import { removeLog, saveLog } from "@/lib/social";
import { assertText, MAX_SLUG_LENGTH, parseLogInput } from "@/lib/validation";

export async function saveLogAction(
  slug: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const validSlug = assertText(slug, "slug", MAX_SLUG_LENGTH);
  const parsed = parseLogInput(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await redirectOnExpiredSession(() => saveLog(validSlug, parsed.value));
  } catch (error) {
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null };
}

export async function removeLogAction(slug: string): Promise<void> {
  await redirectOnExpiredSession(() => removeLog(assertText(slug, "slug", MAX_SLUG_LENGTH)));
  revalidatePath("/", "layout");
}
