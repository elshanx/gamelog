"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { toFormState, type FormState } from "@/lib/form-state";
import { resolveReport, type ModerationAction } from "@/lib/moderation";
import { redirectOnExpiredSession } from "@/lib/session";
import { assertLogId } from "@/lib/validation";

const ACTIONS: readonly string[] = ["hide_review", "remove_photo", "remove_bio", "suspend"] satisfies ModerationAction[];

const isAction = (value: unknown): value is ModerationAction => typeof value === "string" && ACTIONS.includes(value);

export async function resolveAction(reportId: number, _state: FormState, formData: FormData): Promise<FormState> {
  const id = assertLogId(reportId);
  const actions = formData.getAll("action").filter(isAction);
  try {
    await redirectOnExpiredSession(() => resolveReport(id, actions));
  } catch (error) {
    unstable_rethrow(error);
    return toFormState(error, formData);
  }
  revalidatePath("/", "layout");
  return { error: null, saved: true };
}
