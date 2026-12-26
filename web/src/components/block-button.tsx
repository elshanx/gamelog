import { blockAction } from "@/app/moderation-actions";
import { buttonClass } from "@/components/class-names";
import { CloseButton, Modal } from "@/components/modal";
import { SubmitButton } from "@/components/submit-button";

export function BlockButton({ username, name }: { username: string; name: string }) {
  return (
    <Modal trigger="Block" triggerClass={buttonClass("quiet")} title={`Block ${name}`}>
      <p className="text-soft">
        You stop seeing each other’s logs and reviews, any follows between you are removed, and neither of you can follow or GG the
        other. Your public page stays visible to anyone who is not signed in.
      </p>
      <form action={blockAction.bind(null, username, true)} className="flex flex-wrap justify-end gap-2">
        <CloseButton>Cancel</CloseButton>
        <SubmitButton variant="danger" pendingLabel="Blocking">
          Block
        </SubmitButton>
      </form>
    </Modal>
  );
}
