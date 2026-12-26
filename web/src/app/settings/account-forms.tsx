import { FieldsForm } from "@/components/fields-form";
import { Section } from "@/components/section";
import { ToneIcon } from "@/components/tone-icon";
import { changePasswordAction, deleteAccountAction } from "./account-actions";

const passwordFields = [
  { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
];

const deleteFields = [{ name: "password", label: "Your password", type: "password", autoComplete: "current-password" }];

export function AccountForms() {
  return (
    <>
      <Section title="Password">
        <FieldsForm
          action={changePasswordAction}
          fields={passwordFields}
          submitLabel="Change password"
          pendingLabel="Saving"
          variant="secondary"
          inSettings
          done={
            <p className="text-success">
              <ToneIcon tone="success" />
              Password changed. Other devices are signed out.
            </p>
          }
        />
      </Section>
      <Section title="Delete account">
        <p className="mb-3 text-mute">
          This removes your profile, logs, ratings, reviews, favourites, follows and photo. It cannot be undone.
        </p>
        <FieldsForm
          action={deleteAccountAction}
          fields={deleteFields}
          submitLabel="Delete my account"
          pendingLabel="Deleting"
          variant="destructive"
          inSettings
        />
      </Section>
    </>
  );
}
