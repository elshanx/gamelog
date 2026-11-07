import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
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
  return <AuthForm action={signupAction} fields={fields} submitLabel="Sign up" />;
}

export default function SignupPage() {
  return (
    <main className="space-y-6 p-6">
      <h1>Sign up</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SignupForm />
      </Suspense>
      <p>
        Have an account? <Link href="/login">Log in</Link>
      </p>
    </main>
  );
}
