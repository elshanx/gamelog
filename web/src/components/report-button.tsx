import { Modal } from "@/components/modal";
import { ReportForm } from "@/components/report-form";
import type { ReportTarget } from "@/lib/moderation";

type ReportButtonProps = { target: ReportTarget; name: string; triggerClass: string };

export function ReportButton({ target, name, triggerClass }: ReportButtonProps) {
  const title = target.kind === "review" ? `Report ${name}’s review` : `Report ${name}`;
  return (
    <Modal trigger="Report" triggerClass={triggerClass} title={title}>
      <ReportForm target={target} />
    </Modal>
  );
}
