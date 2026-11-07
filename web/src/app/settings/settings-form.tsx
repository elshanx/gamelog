"use client";

import { useActionState } from "react";
import type { FormAction } from "@/lib/form-state";
import { MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH } from "@/lib/validation";

type SettingsFormProps = { action: FormAction; displayName: string; bio: string };

export function SettingsForm({ action, displayName, bio }: SettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="space-y-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="displayName">Display name</label>
        <input
          id="displayName"
          name="displayName"
          defaultValue={displayName}
          required
          maxLength={MAX_DISPLAY_NAME_LENGTH}
          className="border"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" name="bio" defaultValue={bio} maxLength={MAX_BIO_LENGTH} rows={4} className="border" />
      </div>
      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        Save
      </button>
    </form>
  );
}
