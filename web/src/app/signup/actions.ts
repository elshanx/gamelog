"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signup } from "@/lib/auth";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { returnPath } from "@/lib/return-path";
import { parseSignup } from "@/lib/validation";

export async function signupAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseSignup(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await signup(parsed.value);
  } catch (error) {
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  redirect(returnPath(formData.get("next")) ?? "/");
}
