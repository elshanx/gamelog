import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { OwnerValue } from "@/components/owner-value";
import { COLLECTED, HANDLING } from "./sections";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What gamelog stores about you, what is public, which services it uses and how to delete your account.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={
        <>
          gamelog is run by <OwnerValue name="LEGAL_NAME" />. This page says what the site stores about you and why. Questions and
          requests go to <OwnerValue name="CONTACT_EMAIL" />.
        </>
      }
      sections={[...COLLECTED, ...HANDLING]}
    />
  );
}
