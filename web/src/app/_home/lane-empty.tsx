import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import type { Lane } from "@/lib/stage";

export const EMPTY_LANES: Record<Lane, { title: string; text: string }> = {
  friends: {
    title: "No friends’ logs yet",
    text: "When someone you follow logs a game, its art takes over this screen. Follow players from their reviews on any game page.",
  },
  playing: { title: "Nothing in play", text: "Log a game as playing and it waits for you here, ready to pick back up." },
  backlog: { title: "Your backlog is empty", text: "Log a game as backlog and it lands in this pile for later." },
};

export function LaneEmpty({ lane }: { lane: Lane }) {
  const { title, text } = EMPTY_LANES[lane];
  return (
    <div className="rise space-y-5">
      <h1 className="display max-w-[14ch] text-[2.5rem] sm:text-6xl">{title}</h1>
      <p className="max-w-[30rem] text-lg text-mute">{text}</p>
      <Link href="/games" className={`${buttonClass("primary")} min-h-13`}>
        Find a game
      </Link>
    </div>
  );
}

const SLOTS = ["first", "second", "third", "fourth", "fifth"];

export function EmptyDock() {
  return (
    <div aria-hidden="true" className="rail">
      {SLOTS.map((slot) => (
        <span key={slot} className="tile empty-tile" />
      ))}
    </div>
  );
}
