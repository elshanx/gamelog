import Link from "next/link";
import type { LegalSection } from "@/components/legal-page";
import { OwnerValue } from "@/components/owner-value";

export const SECTIONS: LegalSection[] = [
  {
    title: "Your account",
    body: <p>Keep your password to yourself and give an email address you can read. You are responsible for what your account posts.</p>,
  },
  {
    title: "What you may not post or do",
    body: (
      <ul>
        <li>Harassment, threats or hate speech.</li>
        <li>Sexual content, or anything that is against the law.</li>
        <li>Spam, advertising or pretending to be someone else.</li>
        <li>Text or pictures you have no right to use.</li>
        <li>Attempts to break, overload or scrape the site, or to get into another account.</li>
      </ul>
    ),
  },
  {
    title: "Your content",
    body: (
      <p>
        What you write and upload stays yours. You allow gamelog to store it, show it and resize it so the site can work, until you
        delete it.
      </p>
    ),
  },
  {
    title: "Moderation",
    body: (
      <p>
        You can report a review or a profile and block a player. We may hide a review, remove a photo or bio, or suspend an account
        that breaks these terms. If you think we got it wrong, write to <OwnerValue name="CONTACT_EMAIL" />.
      </p>
    ),
  },
  {
    title: "Game information",
    body: (
      <p>
        Game details and images come from IGDB.com and belong to their owners. They can be incomplete or wrong. To report content
        that infringes your rights, write to <OwnerValue name="CONTACT_EMAIL" />.
      </p>
    ),
  },
  {
    title: "Ending your account",
    body: (
      <p>
        You can delete your account in Settings at any time. The <Link href="/privacy" className="link">
          privacy policy
        </Link> says what that
        removes.
      </p>
    ),
  },
  {
    title: "No guarantee",
    body: (
      <p>
        The site is provided as it is. It may change, stop or lose data, so keep your own copy of anything you cannot replace. As
        far as the law allows, we are not liable for losses that come from using it.
      </p>
    ),
  },
  {
    title: "Law and changes",
    body: (
      <p>
        The law of <OwnerValue name="LEGAL_JURISDICTION" /> applies to these terms. If they change, the date at the top changes with
        them.
      </p>
    ),
  },
];
