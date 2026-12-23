import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { NarrowColumn } from "@/components/narrow-column";
import { FormSkeleton } from "@/components/skeleton";
import { redirectIfSignedIn } from "@/lib/auth";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Log in" };

const fields = [
  { name: "login", label: "Username or email", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

async function LoginForm() {
  await redirectIfSignedIn();
  return <AuthForm action={loginAction} fields={fields} submitLabel="Log in" pendingLabel="Logging in" />;
}

export default function LoginPage() {
  return (
    <NarrowColumn title="Log in">
      <Suspense fallback={<FormSkeleton fields={["login", "password"]} />}>
        <LoginForm />
      </Suspense>
      <p>
        No account?{" "}
        <Link href="/signup" className="link">
          Sign up
        </Link>
      </p>
    </NarrowColumn>
  );
}
