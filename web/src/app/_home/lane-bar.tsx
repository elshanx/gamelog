import Link from "next/link";
import { LANES, laneHref, type Lane } from "@/lib/stage";

export const LANE_NAMES: Record<Lane, string> = { friends: "Friends", playing: "Now playing", backlog: "Your backlog" };

const HINTS = [
  { button: "A", label: "Open" },
  { button: "B", label: "Back" },
  { button: "LB RB", label: "Lists" },
];

type LaneBarProps = { lane: Lane; search: string; padConnected: boolean; hasLatest: boolean; onLane: (lane: Lane) => void };

export function LaneBar({ lane, search, padConnected, hasLatest, onLane }: LaneBarProps) {
  return (
    <div className="gutter relative flex items-center gap-2 sm:gap-6">
      <nav aria-label="Lists" className="-mx-2 flex gap-1 sm:mx-0">
        {LANES.map((name) => (
          <Link
            key={name}
            href={laneHref(name, search)}
            prefetch={false}
            aria-current={name === lane ? "true" : undefined}
            className="lane"
            onClick={(event) => {
              event.preventDefault();
              onLane(name);
            }}
          >
            {LANE_NAMES[name]}
          </Link>
        ))}
      </nav>
      {padConnected && (
        <p className="hidden items-center gap-4 text-[0.8125rem] text-mute md:flex">
          {HINTS.map(({ button, label }) => (
            <span key={button} className="flex items-center gap-1.5">
              <kbd className="display flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1.5 text-xs text-deep">{button}</kbd>
              {label}
            </span>
          ))}
        </p>
      )}
      {hasLatest && (
        <a href="#latest" className="ml-auto hidden min-h-11 items-center gap-2 rounded-full bg-deep/85 pr-4 pl-5 text-[0.9375rem] font-semibold md:inline-flex">
          Latest logs
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth={3}>
            <path d="m5 9 7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      )}
    </div>
  );
}
