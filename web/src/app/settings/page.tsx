import type { Metadata } from "next";
import { Suspense } from "react";
import { NarrowColumn } from "@/components/narrow-column";
import { FormSkeleton } from "@/components/skeleton";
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
    <NarrowColumn title="Settings">
      <Suspense fallback={<FormSkeleton fields={["name", "bio"]} />}>
        <Settings />
      </Suspense>
    </NarrowColumn>
  );
}
