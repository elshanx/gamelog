import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { updateProfileAction } from "./actions";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  const { displayName, bio } = await requireUser();
  return <SettingsForm action={updateProfileAction} displayName={displayName} bio={bio} />;
}

export default function SettingsPage() {
  return (
    <main className="space-y-6 p-6">
      <h1>Settings</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <Settings />
      </Suspense>
    </main>
  );
}
