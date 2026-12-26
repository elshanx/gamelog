"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getGame } from "@/lib/games";
import { assertQuickChange, mergeQuickLog, toQuickLog, type QuickLogChange, type QuickLogResult } from "@/lib/quick-log";
import { redirectOnExpiredSession } from "@/lib/session";
import { removeLog, saveLog, type Log, type LogInput } from "@/lib/social";
import { assertText, MAX_SLUG_LENGTH } from "@/lib/validation";

const LOAD_FAILED = "Could not load your log. Close this and try again.";

const SAVE_FAILED = "Could not save. Try again.";

const REMOVE_FAILED = "Could not remove it. Try again.";

async function currentLog(slug: string): Promise<Log | null> {
  const game = await getGame(slug);
  if (!game) throw new Error("Unknown game");
  return game.viewerLog;
}

export async function readQuickLogAction(slug: string): Promise<QuickLogResult> {
  const validSlug = assertText(slug, "slug", MAX_SLUG_LENGTH);
  try {
    return { log: toQuickLog(await currentLog(validSlug)), error: null, saved: false };
  } catch (error) {
    unstable_rethrow(error);
    return { log: null, error: LOAD_FAILED, saved: false };
  }
}

async function write(
  slug: string,
  returnTo: string,
  next: (current: Log | null) => LogInput | null,
): Promise<QuickLogResult> {
  const validSlug = assertText(slug, "slug", MAX_SLUG_LENGTH);
  try {
    const saved = await redirectOnExpiredSession(async () => {
      const current = await currentLog(validSlug);
      const input = next(current);
      return input ? saveLog(validSlug, input) : current;
    }, returnTo);
    revalidatePath("/", "layout");
    return { log: toQuickLog(saved), error: null, saved: true };
  } catch (error) {
    unstable_rethrow(error);
    return { log: null, error: SAVE_FAILED, saved: false };
  }
}

export async function quickLogAction(slug: string, change: QuickLogChange, returnTo: string): Promise<QuickLogResult> {
  const valid = assertQuickChange(change);
  return write(slug, returnTo, (current) => mergeQuickLog(current, valid));
}

export async function wantGameAction(slug: string, returnTo: string): Promise<QuickLogResult> {
  return write(slug, returnTo, (current) => (current ? null : mergeQuickLog(null, { status: "backlog" })));
}

export async function removeLogAction(slug: string, returnTo: string): Promise<QuickLogResult> {
  const validSlug = assertText(slug, "slug", MAX_SLUG_LENGTH);
  try {
    await redirectOnExpiredSession(() => removeLog(validSlug), returnTo);
  } catch (error) {
    unstable_rethrow(error);
    return { log: null, error: REMOVE_FAILED, saved: false };
  }
  revalidatePath("/", "layout");
  return { log: null, error: null, saved: true };
}
