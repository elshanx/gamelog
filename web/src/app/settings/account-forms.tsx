import { FieldsForm } from "@/components/fields-form";
import { ToneIcon } from "@/components/tone-icon";
import { buttonVariants } from "@/components/ui/button";
import { changePasswordAction, deleteAccountAction } from "./account-actions";
import { SettingsRow } from "./settings-row";

const passwordFields = [
  { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
];

const deleteFields = [{ name: "password", label: "Your password", type: "password", autoComplete: "current-password" }];

export function AccountForms() {
  return (
    <>
      <SettingsRow title="Password" hint="Changing it signs out your other devices.">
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
      </SettingsRow>
      <SettingsRow title="Delete account" hint="Removes your profile, logs, ratings, reviews, favourites, follows and photo. It cannot be undone.">
        <details>
          <summary className={buttonVariants({ variant: "destructive", className: "w-fit list-none [&::-webkit-details-marker]:hidden" })}>
            Delete account
          </summary>
          <div className="mt-4">
            <FieldsForm
          action={deleteAccountAction}
          fields={deleteFields}
          submitLabel="Delete my account"
          pendingLabel="Deleting"
          variant="destructive"
          inSettings
            />
          </div>
        </details>
      </SettingsRow>
    </>
  );
}
