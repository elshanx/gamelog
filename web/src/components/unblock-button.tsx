import { blockAction } from "@/app/moderation-actions";
import { SubmitButton } from "@/components/submit-button";

export function UnblockButton({ username, name }: { username: string; name: string }) {
  return (
    <form action={blockAction.bind(null, username, false)}>
      <SubmitButton variant="secondary" pendingLabel="Unblocking" label={`Unblock ${name}`}>
        Unblock
      </SubmitButton>
    </form>
  );
}
