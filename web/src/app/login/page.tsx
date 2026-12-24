import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { NarrowColumn } from "@/components/narrow-column";
import { FormSkeleton } from "@/components/skeleton";
import { redirectIfSignedIn } from "@/lib/auth";
import { firstParam } from "@/lib/params";
import { authHref, returnPath } from "@/lib/return-path";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Log in" };

const fields = [
  { name: "login", label: "Username or email", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

type LoginProps = { searchParams: Promise<{ next?: string | string[] }> };

async function LoginForm({ searchParams }: LoginProps) {
  const next = returnPath(firstParam((await searchParams).next));
  await redirectIfSignedIn(next);
  return (
    <>
      <AuthForm action={loginAction} fields={fields} submitLabel="Log in" pendingLabel="Logging in" next={next} />
      <p>
        No account?{" "}
        <Link href={authHref("/signup", next)} className="link">
          Sign up
        </Link>
      </p>
    </>
  );
}

export default function LoginPage({ searchParams }: LoginProps) {
  return (
    <NarrowColumn title="Log in">
      <Suspense fallback={<FormSkeleton fields={["login", "password"]} />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </NarrowColumn>
  );
}
