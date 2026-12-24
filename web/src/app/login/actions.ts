"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { login } from "@/lib/auth";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { returnPath } from "@/lib/return-path";
import { parseLogin } from "@/lib/validation";

export async function loginAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseLogin(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);

  try {
    await login(parsed.value);
  } catch (error) {
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  redirect(returnPath(formData.get("next")) ?? "/");
}
