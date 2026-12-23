import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { NarrowColumn } from "@/components/narrow-column";
import { FormSkeleton } from "@/components/skeleton";
import { redirectIfSignedIn } from "@/lib/auth";
import { signupAction } from "./actions";

export const metadata: Metadata = { title: "Sign up" };

const fields = [
  { name: "username", label: "Username", type: "text", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
];

async function SignupForm() {
  await redirectIfSignedIn();
  return <AuthForm action={signupAction} fields={fields} submitLabel="Sign up" pendingLabel="Signing up" />;
}

export default function SignupPage() {
  return (
    <NarrowColumn title="Sign up">
      <Suspense fallback={<FormSkeleton fields={["username", "email", "password"]} />}>
        <SignupForm />
      </Suspense>
      <p>
        Have an account?{" "}
        <Link href="/login" className="link">
          Log in
        </Link>
      </p>
    </NarrowColumn>
  );
}
