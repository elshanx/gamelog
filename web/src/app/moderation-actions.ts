"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { failedForm, toFormState, type FormState } from "@/lib/form-state";
import { sendReport, setBlock, type ReportTarget } from "@/lib/moderation";
import { profilePath } from "@/lib/params";
import { redirectOnExpiredSession } from "@/lib/session";
import { assertLogId, assertText, MAX_USERNAME_LENGTH, parseReport } from "@/lib/validation";

function checkedTarget(target: ReportTarget): ReportTarget {
  if (target.kind === "review") return { kind: "review", logId: assertLogId(target.logId) };
  return { kind: "profile", username: assertText(target.username, "username", MAX_USERNAME_LENGTH) };
}

export async function reportAction(target: ReportTarget, _state: FormState, formData: FormData): Promise<FormState> {
  const checked = checkedTarget(target);
  const parsed = parseReport(formData);
  if (!parsed.ok) return failedForm(parsed.error, formData);
  try {
    await redirectOnExpiredSession(() => sendReport(checked, parsed.value));
  } catch (error) {
    unstable_rethrow(error);
    return toFormState(error, formData);
  }
  return { error: null, saved: true };
}

export async function blockAction(username: string, blocked: boolean): Promise<void> {
  const valid = assertText(username, "username", MAX_USERNAME_LENGTH);
  await redirectOnExpiredSession(() => setBlock(valid, blocked === true), profilePath(valid));
  revalidatePath("/", "layout");
}
