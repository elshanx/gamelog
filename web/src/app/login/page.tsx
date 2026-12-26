import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen, type AuthSearchParams } from "@/components/auth-screen";
import { AuthSkeleton } from "@/components/auth-skeleton";
import { TextLink } from "@/components/text-link";
import { loginAction } from "./actions";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your gamelog diary.",
};

const fields = [
  { name: "login", label: "Username or email", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export default function LoginPage({ searchParams }: { searchParams: AuthSearchParams }) {
  return (
    <div className="page-frame">
      <Suspense fallback={<AuthSkeleton fields={fields} />}>
        <AuthScreen
          searchParams={searchParams}
          title="Log in"
          intro="Welcome back."
          other={{ page: "/signup", question: "No account?", label: "Sign up" }}
          action={loginAction}
          fields={fields}
          submitLabel="Log in"
          pendingLabel="Logging in"
          help={
            <p>
              Forgot your password? <TextLink href="/forgot-password">Reset it</TextLink>
            </p>
          }
        />
      </Suspense>
    </div>
  );
}
