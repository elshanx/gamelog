import Link from "next/link";
import { buttonClass } from "@/components/class-names";

export function FeedEmpty() {
  return (
    <div className="space-y-3 py-4">
      <p className="max-w-[48ch] text-mute">
        Nothing from friends yet. Open a trending game, choose a player in its reviews and follow them. Their logs show up here.
      </p>
      <Link href="/games" className={buttonClass("secondary")}>
        Browse trending games
      </Link>
    </div>
  );
}
