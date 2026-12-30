import type { ReactNode } from "react";
import { DateText } from "@/components/date-text";
import { GgButton } from "@/components/gg-button";
import { ReportButton } from "@/components/report-button";
import type { Log } from "@/lib/social";

type LogActionsProps = { log: Log; canLike: boolean; returnTo?: string; className?: string; children?: ReactNode };

export function LogActions({ log, canLike, returnTo, className = "", children }: LogActionsProps) {
  const { id, review, updatedAt, likeCount, likedByViewer, user } = log;
  return (
    <div className={`flex items-center gap-2 text-xs text-mute ${className}`}>
      <DateText value={updatedAt} />
      <GgButton logId={id} count={likeCount} liked={likedByViewer} canGive={canLike} name={user.displayName} returnTo={returnTo} />
      {canLike && review && <ReportButton target={{ kind: "review", logId: id }} name={user.displayName} quiet />}
      {children}
    </div>
  );
}
