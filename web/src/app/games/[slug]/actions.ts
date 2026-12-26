"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { ApiError } from "@/lib/api";
import { failedForm, type FormState } from "@/lib/form-state";
import { gamePath } from "@/lib/return-path";
import { redirectOnExpiredSession } from "@/lib/session";
import { saveLog } from "@/lib/social";
import { assertText, MAX_SLUG_LENGTH, parseLogInput } from "@/lib/validation";

const SAVE_FAILED = "Could not save just now. Your text is still here, so try again.";

export async function saveLogAction(
  slug: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const validSlug = assertText(slug, "slug", MAX_SLUG_LENGTH);
  const parsed = parseLogInput(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await redirectOnExpiredSession(() => saveLog(validSlug, parsed.value), gamePath(validSlug));
  } catch (error) {
    unstable_rethrow(error);
    const refused = error instanceof ApiError && error.status < 500;
    return failedForm(refused ? error.message : SAVE_FAILED, formData);
  }
  revalidatePath("/", "layout");
  return { error: null };
}
