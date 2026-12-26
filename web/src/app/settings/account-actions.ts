"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changePassword, deleteAccount, removeAvatar, uploadAvatar } from "@/lib/account";
import { failedForm, type FormState } from "@/lib/form-state";
import { signedInFormState } from "@/lib/session";
import { parseDeleteAccount, parsePasswordChange } from "@/lib/validation";

async function save(formData: FormData, work: () => Promise<unknown>): Promise<FormState> {
  try {
    await work();
  } catch (error) {
    return signedInFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null, saved: true };
}

export async function changePasswordAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parsePasswordChange(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);
  return save(formData, () => changePassword(parsed.value));
}

export async function deleteAccountAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseDeleteAccount(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);
  const result = await save(formData, () => deleteAccount(parsed.value));
  if (result.saved) redirect("/");
  return result;
}

export async function uploadAvatarAction(_state: FormState, formData: FormData): Promise<FormState> {
  const image = formData.get("avatar");
  if (!(image instanceof File) || image.size === 0) return failedForm("Choose an image first", formData);
  return save(formData, () => uploadAvatar(image));
}

export async function removeAvatarAction(_state: FormState, formData: FormData): Promise<FormState> {
  return save(formData, removeAvatar);
}
