"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { toFormState, type FormState } from "@/lib/form-state";
import { redirectOnExpiredSession } from "@/lib/session";
import { updateProfile } from "@/lib/social";
import { parseProfileInput } from "@/lib/validation";

export async function updateProfileAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseProfileInput(formData);
  if (!parsed.ok) return { error: parsed.error };

  let username: string;
  try {
    ({ username } = await redirectOnExpiredSession(() => updateProfile(parsed.value)));
  } catch (error) {
    return toFormState(error);
  }
  revalidatePath("/", "layout");
  redirect(`/u/${encodeURIComponent(username)}`);
}
