"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signup } from "@/lib/auth";
import { toFormState, type FormState } from "@/lib/form-state";
import { parseSignup } from "@/lib/validation";

export async function signupAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseSignup(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    await signup(parsed.value);
  } catch (error) {
    return toFormState(error);
  }
  revalidatePath("/", "layout");
  redirect("/");
}
