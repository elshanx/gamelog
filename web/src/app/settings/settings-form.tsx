"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { TextAreaField, TextField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { ToneIcon } from "@/components/tone-icon";
import type { User } from "@/lib/api";
import { namedFields } from "@/lib/field-errors";
import type { FormAction } from "@/lib/form-state";
import { profilePath } from "@/lib/params";
import { useFormAction } from "@/lib/use-form-action";
import { charCount, MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH } from "@/lib/validation";
import { CharCount } from "./char-count";
import { SettingsRow } from "./settings-row";

export function SettingsForm({ action, user }: { action: FormAction; user: User }) {
  const { form, state, error, formAction, keptValue } = useFormAction(action);
  const [name, setName] = useState(() => keptValue("displayName", user.displayName));
  const [bio, setBio] = useState(() => keptValue("bio", user.bio));
  const errorId = useId();
  const invalid = namedFields(error, ["displayName", "bio"]);
  const saved = state.saved && state.values?.displayName === name.trim() && state.values.bio === bio.trim();
  const fieldState = (field: string, value: string, max: number) => ({
    hint: <CharCount value={value} max={max} />,
    error: invalid.length === 1 && invalid[0] === field ? error : null,
    invalid: invalid.includes(field) || charCount(value.trim()) > max,
    describedBy: errorId,
  });

  return (
    <SettingsRow title="Profile" hint="Your name and a few words about what you play.">
      <form ref={form} action={formAction} className="grid grid-cols-1 gap-4">
        <TextField label="Display name" name="displayName" dir="auto" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="nickname" {...fieldState("displayName", name, MAX_DISPLAY_NAME_LENGTH)} />
        <TextAreaField label="Bio" name="bio" dir="auto" value={bio} onChange={(event) => setBio(event.target.value)} rows={4} {...fieldState("bio", bio, MAX_BIO_LENGTH)} />
        <FormError id={errorId} message={invalid.length === 1 ? null : error} />
        <div className="grid sm:justify-start">
          <SubmitButton pendingLabel="Saving">Save profile</SubmitButton>
        </div>
        <p role="status" className="text-success empty:absolute">
          {saved && (
            <>
              <ToneIcon tone="success" />
              Saved.{" "}
              <Link href={profilePath(user.username)} className="link inline-flex min-h-11 items-center">
                See your profile
              </Link>
            </>
          )}
        </p>
      </form>
    </SettingsRow>
  );
}
