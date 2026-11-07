import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { redirectIfSignedIn } from "@/lib/auth";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Log in" };

const fields = [
  { name: "login", label: "Username or email", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

async function LoginForm() {
  await redirectIfSignedIn();
  return <AuthForm action={loginAction} fields={fields} submitLabel="Log in" />;
}

export default function LoginPage() {
  return (
    <main className="space-y-6 p-6">
      <h1>Log in</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <LoginForm />
      </Suspense>
      <p>
        No account? <Link href="/signup">Sign up</Link>
      </p>
    </main>
  );
}
