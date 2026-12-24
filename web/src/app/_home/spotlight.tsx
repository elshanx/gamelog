import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonClass } from "@/components/class-names";
import { GgButton } from "@/components/gg-button";
import { longestWordLength } from "@/lib/format";
import type { StageEntry } from "@/lib/stage";
import { Byline } from "./byline";
import { Voice } from "./voice";

function PencilIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4.5 fill-current">
      <path d="M4 20l1-5L16 4l4 4L9 19z" />
    </svg>
  );
}

export function Spotlight({ entry }: { entry: StageEntry }) {
  const { log, own } = entry;
  const { game, user } = log;
  const href = `/games/${encodeURIComponent(game.slug)}`;
  return (
    <>
      <h1 className="display hero-title pool rise" data-long={game.name.length > 60 || undefined} style={{ "--len": game.name.length, "--word": longestWordLength(game.name) } as CSSProperties}>
        <Link href={href} className="hover:text-soft">
          {game.name}
        </Link>
      </h1>
      <div className="hero-body rise rise-late">
        <Byline entry={entry} />
        <Voice entry={entry} />
        <div className="mt-0.5 flex flex-wrap gap-3">
          <Link href={href} className={`${buttonClass("primary")} min-h-13 text-[1.0625rem] shadow-[0_10px_28px_-12px_var(--accent)]`}>
            <PencilIcon />
            Log it
          </Link>
          {!own && (
            <div className="flex *:*:min-h-13">
              <GgButton logId={log.id} count={log.likeCount} liked={log.likedByViewer} canGive name={user.displayName} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
