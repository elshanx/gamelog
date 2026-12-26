import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function FeedEmpty() {
  return (
    <div className="space-y-3 py-4">
      <p className="max-w-[48ch] text-mute">
        Nothing from friends yet. Open a trending game, choose a player in its reviews and follow them. Their logs show up here.
      </p>
      <Link href="/games" className={buttonVariants({ variant: "secondary" })}>
        Browse trending games
      </Link>
    </div>
  );
}
