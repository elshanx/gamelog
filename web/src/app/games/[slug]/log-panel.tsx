import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { Section } from "@/components/section";
import { SubmitButton } from "@/components/submit-button";
import type { Log } from "@/lib/social";
import { removeLogAction, saveLogAction } from "./actions";
import { LogForm } from "./log-form";

type LogPanelProps = { slug: string; log: Log | null; signedIn: boolean };

export function LogPanel({ slug, log, signedIn }: LogPanelProps) {
  return (
    <div className="rounded-panel bg-panel/94 p-5 sm:p-6">
      <Section title="Your log">
      {signedIn ? (
        <>
          <LogForm key={log?.updatedAt} action={saveLogAction.bind(null, slug)} log={log} />
          {log && (
            <form action={removeLogAction.bind(null, slug)}>
              <SubmitButton variant="secondary" pendingLabel="Removing">
                Remove log
              </SubmitButton>
            </form>
          )}
        </>
      ) : (
        <Link href="/login" className={buttonClass("primary")}>
          Log in to log this game
        </Link>
      )}
    </Section>
    </div>
  );
}
