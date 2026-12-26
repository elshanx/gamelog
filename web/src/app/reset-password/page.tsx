import type { Metadata } from "next";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = {
  title: "New password",
  description: "Choose a new password for your gamelog account.",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <div className="page-frame">
      <ResetForm />
    </div>
  );
}
