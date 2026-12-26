import type { LegalSection } from "@/components/legal-page";
import { OwnerValue } from "@/components/owner-value";

export const COLLECTED: LegalSection[] = [
  {
    title: "What you give us",
    body: (
      <ul>
        <li>A username, an email address and a password. We store a one-way hash of the password, never the password itself.</li>
        <li>Your display name, bio and photo, if you add them.</li>
        <li>Your game logs: status, rating, review and the dates you saved them. Your favourite games.</li>
        <li>Who you follow, the logs you GG, the players you block and the reports you send.</li>
      </ul>
    ),
  },
  {
    title: "What is public",
    body: (
      <>
        <p>
          Your username, display name, photo, bio, favourites, logs, ratings, reviews, GG counts and follower counts can be seen
          by anyone, including people who are not signed in, and by search engines.
        </p>
        <p>
          Your email address is never shown to other players. Blocking a player hides your logs from them while they are signed
          in. It cannot hide public pages from someone who is signed out.
        </p>
      </>
    ),
  },
  {
    title: "Your photo",
    body: (
      <p>
        We crop it to a square and save a new copy. Details inside the original file, such as where it was taken, are not kept, and
        neither is the original. A photo you remove can stay in a browser cache for up to a day.
      </p>
    ),
  },
  {
    title: "Cookies and browser storage",
    body: (
      <>
        <p>
          One cookie, called <code className="slashed-zero">session</code>, keeps you signed in. It lasts 30 days, scripts cannot
          read it and it is not used to track you.
        </p>
        <p>
          Changes to a game log that you have not saved are kept in your browser’s session storage, which the browser clears when
          you close the tab.
        </p>
        <p>There are no analytics, advertising or tracking cookies.</p>
      </>
    ),
  },
];

export const HANDLING: LegalSection[] = [
  {
    title: "Server logs and abuse limits",
    body: (
      <>
        <p>
          For each request the service records the method, the address requested (which can include a username or game name), the
          result and the time taken, plus error messages when something fails. It does not record IP addresses.
        </p>
        <p>
          To slow down password guessing and spam, we count attempts per login name or account, and requests per IP address, in
          memory for a short time.
        </p>
        <p>The company that hosts the site receives your IP address with every request and may keep its own logs.</p>
      </>
    ),
  },
  {
    title: "Other services",
    body: (
      <ul>
        <li>
          Game details and images come from IGDB.com, a Twitch service. When you search for a game, our server sends your search
          words to IGDB without your account details. Images reach you through our server.
        </li>
        <li>If you ask to reset your password, your email address and the reset link pass through an email delivery provider.</li>
        <li>We do not sell your information.</li>
      </ul>
    ),
  },
  {
    title: "Reports and moderation",
    body: (
      <p>
        A report stores who sent it, what it is about, the reason and any details. Moderators see it; the reported player is not
        told who sent it. Moderators can hide a review, remove a photo or bio, or suspend an account. Hidden reviews and suspended
        accounts stay stored but are not shown to others.
      </p>
    ),
  },
  {
    title: "Keeping and deleting",
    body: (
      <>
        <p>
          Sign-in sessions expire after 30 days and password reset links after one hour. Everything else stays until you delete it
          or your account. We keep daily database backups for 14 days, so deleted information can stay in them that long.
        </p>
        <p>
          Deleting your account in Settings removes your profile, photo, logs, reviews, favourites, follows, GGs, blocks, sessions
          and reports by or about you. Game details from IGDB stay.
        </p>
        <p>
          To ask for a copy of your information, to correct it, or to delete a suspended account, write to{" "}
          <OwnerValue name="CONTACT_EMAIL" />.
        </p>
      </>
    ),
  },
  {
    title: "Changes",
    body: <p>If this policy changes, the date at the top changes with it.</p>,
  },
];
