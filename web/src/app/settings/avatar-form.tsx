"use client";

import { Avatar } from "@/components/avatar";
import { FormError } from "@/components/form-error";
import { Section } from "@/components/section";
import { SubmitButton } from "@/components/submit-button";
import type { User } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";
import { removeAvatarAction, uploadAvatarAction } from "./account-actions";

const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

async function uploadWithinLimit(state: FormState, formData: FormData): Promise<FormState> {
  const image = formData.get("avatar");
  if (image instanceof File && image.size > MAX_AVATAR_BYTES) return { error: "Choose an image of at most 4 MB" };
  return uploadAvatarAction(state, formData);
}

function RemovePhoto() {
  const { form, error, formAction } = useFormAction(removeAvatarAction);
  return (
    <form ref={form} action={formAction} className="grid justify-items-start gap-2">
      <FormError message={error} />
      <SubmitButton variant="quiet" pendingLabel="Removing">
        Remove photo
      </SubmitButton>
    </form>
  );
}

export function AvatarForm({ user }: { user: Pick<User, "displayName" | "avatarUrl"> }) {
  const { form, error, formAction } = useFormAction(uploadWithinLimit);
  return (
    <Section title="Photo">
      <div className="flex items-start gap-4">
        <Avatar name={user.displayName} src={user.avatarUrl} size="xl" />
        <div className="grid min-w-0 flex-1 justify-items-start gap-2">
          <form ref={form} action={formAction} className="grid w-full justify-items-start gap-2">
            <label className="grid w-full gap-1">
              <span className="text-mute">JPEG, PNG or WebP up to 4 MB. It is cropped to a square.</span>
              <input
                type="file"
                name="avatar"
                required
                accept="image/jpeg,image/png,image/webp"
                className="w-full min-w-0 text-soft file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-field file:border-0 file:bg-panel file:px-3 file:font-semibold file:text-ink pointer-fine:file:min-h-9"
              />
            </label>
            <FormError message={error} />
            <SubmitButton variant="secondary" pendingLabel="Uploading">
              Upload photo
            </SubmitButton>
          </form>
          {user.avatarUrl && (
            <div className="-ml-3">
              <RemovePhoto />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
