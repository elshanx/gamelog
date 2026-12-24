"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Field, TextAreaField } from "@/components/field";
import { FormError } from "@/components/form-error";
import { ProfileIdentity } from "@/components/profile-identity";
import { SubmitButton } from "@/components/submit-button";
import type { User } from "@/lib/api";
import { namedFields } from "@/lib/field-errors";
import type { FormAction } from "@/lib/form-state";
import { profilePath } from "@/lib/params";
import { useFormAction } from "@/lib/use-form-action";
import { charCount, MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH } from "@/lib/validation";
import { CharCount } from "./char-count";

type SettingsFormProps = { action: FormAction; user: User; favourites: ReactNode; aside: ReactNode };

export function SettingsForm({ action, user, favourites, aside }: SettingsFormProps) {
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
    <div className="settings">
      <div className="settings-editor">
        <h1 className="display pool text-4xl sm:text-5xl">Settings</h1>
        <form ref={form} action={formAction} className="form-panel">
          <Field label="Display name" name="displayName" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="nickname" {...fieldState("displayName", name, MAX_DISPLAY_NAME_LENGTH)} />
          <TextAreaField label="Bio" name="bio" value={bio} onChange={(event) => setBio(event.target.value)} rows={4} {...fieldState("bio", bio, MAX_BIO_LENGTH)} />
          <FormError id={errorId} message={invalid.length === 1 ? null : error} />
          <SubmitButton pendingLabel="Saving">Save profile</SubmitButton>
          <p role="status" className="settings-saved">
            {saved && (
              <>
                Saved.{" "}
                <Link href={profilePath(user.username)} className="link inline-flex min-h-11 items-center">
                  See your shelf
                </Link>
              </>
            )}
          </p>
        </form>
        {aside}
      </div>
      <section aria-label="Preview of your page" className="settings-preview">
        <p className="settings-tag">Preview</p>
        <div className="who pool">
          <ProfileIdentity user={{ ...user, displayName: name.trim() || user.username, bio: bio.trim() }} heading="p" />
        </div>
        {favourites}
      </section>
    </div>
  );
}
