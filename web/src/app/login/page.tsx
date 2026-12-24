import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen, type AuthSearchParams } from "@/components/auth-screen";
import { AuthSkeleton } from "@/components/auth-skeleton";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Log in" };

const fields = [
  { name: "login", label: "Username or email", type: "text", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export default function LoginPage({ searchParams }: { searchParams: AuthSearchParams }) {
  return (
    <div className="page-frame">
      <Suspense fallback={<AuthSkeleton fields={["login", "password"]} />}>
        <AuthScreen
          searchParams={searchParams}
          title="Log in"
          intro="Your diary is where you left it."
          other={{ page: "/signup", question: "No account?", label: "Sign up" }}
          action={loginAction}
          fields={fields}
          submitLabel="Log in"
          pendingLabel="Logging in"
        />
      </Suspense>
    </div>
  );
}
