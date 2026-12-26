"use client";

import { AuthForm } from "@/components/auth-form";
import { AuthHeader } from "@/components/auth-header";
import { AuthSkeleton } from "@/components/auth-skeleton";
import { TextLink } from "@/components/text-link";
import { ToneIcon } from "@/components/tone-icon";
import { resetPasswordAction } from "./actions";
import { useResetToken } from "./use-reset-token";

const fields = [
  { name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
];

function IncompleteLink() {
  return (
    <div className="mx-auto grid max-w-96 justify-items-start gap-3">
      <AuthHeader title="New password" intro="This link is incomplete. Open the whole link from the email." />
      <TextLink href="/forgot-password">Request a new link</TextLink>
    </div>
  );
}

export function ResetForm() {
  const token = useResetToken();
  if (token === null) return <AuthSkeleton fields={fields} />;
  if (token === "") return <IncompleteLink />;
  return (
    <AuthForm
      key={token}
      action={resetPasswordAction}
      fields={fields}
      hidden={{ token }}
      submitLabel="Set new password"
      pendingLabel="Saving"
      header={<AuthHeader title="New password" intro="This signs you out everywhere." />}
      done={
        <p className="text-success">
          <ToneIcon tone="success" />
          Password changed. <TextLink href="/login">Log in</TextLink>
        </p>
      }
      footer={
        <p>
          <TextLink href="/forgot-password">Request a new link</TextLink>
        </p>
      }
    />
  );
}
