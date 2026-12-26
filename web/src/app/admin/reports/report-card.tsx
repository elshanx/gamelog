import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { DateText } from "@/components/date-text";
import { ToneIcon } from "@/components/tone-icon";
import { Badge } from "@/components/ui/badge";
import type { Report } from "@/lib/moderation";
import { gameHref, profilePath } from "@/lib/params";
import { REPORT_REASONS } from "@/lib/validation";
import { ResolveForm, type ActionOption } from "./resolve-form";

function actionsFor({ kind, reviewHidden, target }: Report): ActionOption[] {
  const options: (ActionOption | false)[] = [
    kind === "review" && !reviewHidden && { value: "hide_review", label: "Hide the review" },
    target.avatarUrl !== "" && { value: "remove_photo", label: "Remove the photo" },
    target.bio !== "" && { value: "remove_bio", label: "Remove the bio" },
    !target.suspended && { value: "suspend", label: "Suspend the account" },
  ];
  return options.filter((option) => option !== false);
}

function Reported({ report }: { report: Report }) {
  const { kind, review, gameName, gameSlug, target } = report;
  if (kind === "profile") return <p className="whitespace-pre-line text-soft wrap-anywhere">{target.bio || "No bio."}</p>;
  return (
    <>
      <p className="text-mute">
        Review of{" "}
        <Link href={gameHref(gameSlug)} className="link">
          {gameName}
        </Link>
      </p>
      <p className="whitespace-pre-line text-soft wrap-anywhere">{review || "The author has since removed the text."}</p>
    </>
  );
}

export function ReportCard({ report }: { report: Report }) {
  const { id, reason, details, createdAt, reporter, target } = report;
  return (
    <article className="flex items-start gap-3 py-4">
      <Avatar name={target.displayName} src={target.avatarUrl} size="xl" />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <h2 className="font-semibold wrap-anywhere">
          <Link href={profilePath(target.username)} className="title-link">
            <bdi>{target.displayName}</bdi> (<span className="slashed-zero">@{target.username}</span>)
          </Link>
          {target.suspended && (
            <Badge className="ml-2 align-middle">
              <ToneIcon tone="danger" />
              suspended
            </Badge>
          )}
        </h2>
        <p className="text-mute wrap-anywhere">
          {REPORT_REASONS[reason]}, reported by @{reporter} on <DateText value={createdAt} />
        </p>
        {details && <p className="-indent-[0.42em] whitespace-pre-line wrap-anywhere">“{details}”</p>}
        <Reported report={report} />
        <ResolveForm reportId={id} options={actionsFor(report)} />
      </div>
    </article>
  );
}
