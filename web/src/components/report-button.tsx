import { Modal } from "@/components/modal";
import { ReportForm } from "@/components/report-form";
import { Button } from "@/components/ui/button";
import type { ReportTarget } from "@/lib/moderation";

type ReportButtonProps = { target: ReportTarget; name: string; quiet?: boolean };

export function ReportButton({ target, name, quiet }: ReportButtonProps) {
  const title = target.kind === "review" ? `Report ${name}’s review` : `Report ${name}`;
  const trigger = (
    <Button variant={quiet ? "muted" : "ghost"} size={quiet ? "sm" : "default"} aria-label={title}>
      Report
    </Button>
  );
  return (
    <Modal trigger={trigger} title={title}>
      <ReportForm target={target} />
    </Modal>
  );
}
