import Link from "next/link";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { Hearts } from "@/components/hearts";
import { STATUS_VERB, type StageEntry } from "@/lib/stage";

export function Byline({ entry: { log, own, when } }: { entry: StageEntry }) {
  const { user, status, rating } = log;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem] text-mute sm:text-[1.0625rem]">
      <Avatar name={user.displayName} src={user.avatarUrl} size="m" />
      {own ? (
        <span>
          {status === "playing" ? "You are playing it, updated" : "Added to your backlog"} {when}
        </span>
      ) : (
        <span className="min-w-0 wrap-anywhere">
          <Link href={`/u/${encodeURIComponent(user.username)}`} className="title-link font-bold text-ink">
            {user.displayName}
          </Link>{" "}
          {STATUS_VERB[status]} {when}
        </span>
      )}
      {rating !== null && (
        <span style={{ "--heart": "var(--accent)" } as CSSProperties}>
          <Hearts rating={rating} size="l" />
        </span>
      )}
    </p>
  );
}
