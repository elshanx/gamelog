import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { AuthHeader } from "@/components/auth-header";
import { TextLink } from "@/components/text-link";
import { ToneIcon } from "@/components/tone-icon";
import { forgotPasswordAction } from "./actions";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link by email to choose a new gamelog password.",
};

const fields = [{ name: "email", label: "Email", type: "email", autoComplete: "email" }];

export default function ForgotPasswordPage() {
  return (
    <div className="page-frame">
      <AuthForm
        action={forgotPasswordAction}
        fields={fields}
        submitLabel="Send reset link"
        pendingLabel="Sending"
        header={<AuthHeader title="Forgot password" intro="We email you a link to set a new one." />}
        done={
          <p className="text-success">
            <ToneIcon tone="success" />
            If an account uses that email, we sent a link to it. It works for one hour. We send at most one link every 5
            minutes.
          </p>
        }
        footer={
          <p>
            <TextLink href="/login">Back to log in</TextLink>
          </p>
        }
      />
    </div>
  );
}
