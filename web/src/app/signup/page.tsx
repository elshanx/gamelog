import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthScreen, type AuthSearchParams } from "@/components/auth-screen";
import { AuthSkeleton } from "@/components/auth-skeleton";
import { signupAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a gamelog account and start a diary of the games you play.",
};

const fields = [
  { name: "username", label: "Username", type: "text", autoComplete: "username", hint: "3 to 30 lowercase letters, digits or underscores. It is your page address." },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
];

export default function SignupPage({ searchParams }: { searchParams: AuthSearchParams }) {
  return (
    <div className="page-frame">
      <Suspense fallback={<AuthSkeleton fields={fields} />}>
        <AuthScreen
          searchParams={searchParams}
          title="Sign up"
          intro="Keep a diary of the games you play."
          other={{ page: "/login", question: "Have an account?", label: "Log in" }}
          action={signupAction}
          fields={fields}
          help={
            <p className="mt-2">
              Signing up means you accept the{" "}
              <Link href="/terms" className="link">
                terms
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" className="link">
                privacy policy
              </Link>
              .
            </p>
          }
          submitLabel="Sign up"
          pendingLabel="Signing up"
        />
      </Suspense>
    </div>
  );
}
