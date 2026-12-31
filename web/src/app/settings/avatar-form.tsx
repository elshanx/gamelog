"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/avatar";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { ToneIcon } from "@/components/tone-icon";
import { Button, buttonVariants } from "@/components/ui/button";
import type { User } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";
import { removeAvatarAction, uploadAvatarAction } from "./account-actions";
import { RemovePhoto } from "./remove-photo";

const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

const PICKER_CLASS = buttonVariants({
  variant: "secondary",
  className: "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
});

async function uploadWithinLimit(state: FormState, formData: FormData): Promise<FormState> {
  const image = formData.get("avatar");
  if (image instanceof File && image.size > MAX_AVATAR_BYTES) return { error: "Choose an image of at most 4 MB" };
  return uploadAvatarAction(state, formData);
}

export function AvatarForm({ user }: { user: Pick<User, "displayName" | "avatarUrl"> }) {
  const { form, state, error, formAction } = useFormAction(uploadWithinLimit);
  const [picked, setPicked] = useState("");

  useEffect(() => () => URL.revokeObjectURL(picked), [picked]);

  function preview({ target }: ChangeEvent<HTMLInputElement>) {
    const image = target.files?.[0];
    setPicked(image ? URL.createObjectURL(image) : "");
  }

  return (
    <div className="flex items-start gap-5">
      <Avatar name={user.displayName} src={picked || user.avatarUrl} size="xl" className="size-24!" />
      <div className="grid min-w-0 flex-1 justify-items-start gap-2">
        <div className="flex flex-wrap gap-2">
          <form ref={form} action={formAction} onReset={() => setPicked("")} className="flex flex-wrap gap-2">
            <label className={PICKER_CLASS}>
              {picked ? "Choose another" : "Choose photo"}
              <input type="file" name="avatar" accept="image/jpeg,image/png,image/webp" onChange={preview} className="sr-only" />
            </label>
            {picked && (
              <>
                <SubmitButton pendingLabel="Saving">Save photo</SubmitButton>
                <Button type="reset" variant="ghost">
                  Cancel
                </Button>
              </>
            )}
          </form>
          {!picked && user.avatarUrl && <RemovePhoto action={removeAvatarAction} />}
        </div>
        <FormError message={error} />
        <p role="status" className="text-mute">
          {state.saved && !picked && user.avatarUrl ? (
            <span className="text-success">
              <ToneIcon tone="success" />
              Photo saved.
            </span>
          ) : (
            "JPEG, PNG or WebP up to 4 MB, cropped to a square."
          )}
        </p>
      </div>
    </div>
  );
}
