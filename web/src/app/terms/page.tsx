import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { OwnerValue } from "@/components/owner-value";
import { SECTIONS } from "./sections";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using gamelog: your account, what you may post, moderation and ending your account.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro={
        <>
          gamelog is run by <OwnerValue name="LEGAL_NAME" />. By creating an account or using the site you agree to these terms.
        </>
      }
      sections={SECTIONS}
    />
  );
}
