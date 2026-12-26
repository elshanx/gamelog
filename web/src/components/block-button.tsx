import { blockAction } from "@/app/moderation-actions";
import { CloseButton, Modal } from "@/components/modal";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";

export function BlockButton({ username, name }: { username: string; name: string }) {
  const trigger = (
    <Button variant="ghost" aria-label={`Block ${name}`}>
      Block
    </Button>
  );
  return (
    <Modal trigger={trigger} title={`Block ${name}`} confirm>
      <p className="text-soft">
        You stop seeing each other’s logs and reviews, any follows between you are removed, and neither of you can follow or GG the
        other. Your public page stays visible to anyone who is not signed in.
      </p>
      <form action={blockAction.bind(null, username, true)} className="flex flex-wrap justify-end gap-2">
        <CloseButton>Cancel</CloseButton>
        <SubmitButton variant="destructive" pendingLabel="Blocking">
          Block
        </SubmitButton>
      </form>
    </Modal>
  );
}
