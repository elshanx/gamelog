import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { NarrowColumn } from "@/components/narrow-column";
import { FormSkeleton } from "@/components/skeleton";
import { redirectIfSignedIn } from "@/lib/auth";
import { firstParam } from "@/lib/params";
import { authHref, returnPath } from "@/lib/return-path";
import { signupAction } from "./actions";

export const metadata: Metadata = { title: "Sign up" };

const fields = [
  { name: "username", label: "Username", type: "text", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
];

type SignupProps = { searchParams: Promise<{ next?: string | string[] }> };

async function SignupForm({ searchParams }: SignupProps) {
  const next = returnPath(firstParam((await searchParams).next));
  await redirectIfSignedIn(next);
  return (
    <>
      <AuthForm action={signupAction} fields={fields} submitLabel="Sign up" pendingLabel="Signing up" next={next} />
      <p>
        Have an account?{" "}
        <Link href={authHref("/login", next)} className="link">
          Log in
        </Link>
      </p>
    </>
  );
}

export default function SignupPage({ searchParams }: SignupProps) {
  return (
    <NarrowColumn title="Sign up">
      <Suspense fallback={<FormSkeleton fields={["username", "email", "password"]} />}>
        <SignupForm searchParams={searchParams} />
      </Suspense>
    </NarrowColumn>
  );
}
