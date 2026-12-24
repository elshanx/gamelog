import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import type { User } from "@/lib/api";
import type { Game } from "@/lib/games";
import { authHref, gamePath } from "@/lib/return-path";
import { LogForm } from "./log-form";

function LogInvite({ slug }: { slug: string }) {
  const next = gamePath(slug);
  return (
    <div className="space-y-4">
      <h2 className="display text-2xl">Your log</h2>
      <p className="text-mute">Keep it in your diary: played or not, up to five hearts, and what stuck with you.</p>
      <Link href={authHref("/login", next)} className={`${buttonClass("primary")} w-full whitespace-normal`}>
        Log in to log this game
      </Link>
      <p className="text-center text-sm text-mute">
        New here?{" "}
        <Link href={authHref("/signup", next)} className="link inline-flex min-h-11 items-center">
          Make an account
        </Link>
      </p>
    </div>
  );
}

export function LogPanel({ game, viewer }: { game: Game; viewer: User | null }) {
  const { slug, name, viewerLog } = game;
  return (
    <div id="log" className="log-panel">
      {viewer ? (
        <LogForm slug={slug} name={name} draftKey={`gamelog:draft:${viewer.id}:${slug}`} log={viewerLog} />
      ) : (
        <LogInvite slug={slug} />
      )}
    </div>
  );
}
