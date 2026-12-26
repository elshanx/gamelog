import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { User } from "@/lib/api";
import type { Game } from "@/lib/games";
import { authHref, gamePath } from "@/lib/return-path";
import { LogForm } from "./log-form";

function LogInvite({ slug }: { slug: string }) {
  const next = gamePath(slug);
  return (
    <div>
      <h2 className="sr-only">Your log</h2>
      <Link href={authHref("/login", next)} className={buttonVariants({ className: "w-full" })}>
        Log in to log this game
      </Link>
      <p className="mt-2 text-center text-mute">
        New here?{" "}
        <Link href={authHref("/signup", next)} className="link inline-flex min-h-11 items-center pointer-fine:min-h-7">
          Make an account
        </Link>
      </p>
    </div>
  );
}

export function LogPanel({ game, viewer }: { game: Game; viewer: User | null }) {
  const { slug, name, viewerLog } = game;
  return (
    <div id="log" className="scroll-mt-20">
      {viewer ? (
        <LogForm slug={slug} name={name} draftKey={`gamelog:draft:${viewer.id}:${slug}`} log={viewerLog} />
      ) : (
        <LogInvite slug={slug} />
      )}
    </div>
  );
}
