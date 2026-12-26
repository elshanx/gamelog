import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RowSkeleton, TileSkeleton } from "@/components/row-skeletons";
import { lookUpUser } from "@/lib/api";
import { Announced } from "./_home/announced";
import { Friends } from "./_home/friends";
import { GameRow } from "./_home/game-row";

export const metadata: Metadata = {
  title: { absolute: "gamelog · track the games you play" },
  description: "See trending and new games, log what you play, rate it and follow friends.",
};

async function GuestLine() {
  if ((await lookUpUser()) !== null) return null;
  return (
    <p className="pt-4 text-soft">
      Log the games you play, rate them and see what friends play.{" "}
      <Link href="/signup" className="link inline-flex min-h-11 items-center font-semibold pointer-fine:min-h-0">
        Sign up
      </Link>
    </p>
  );
}

async function Lower() {
  const user = await lookUpUser();
  if (user === null) return <Announced user={null} />;
  return (
    <div className="grid gap-x-8 lg:grid-cols-[3fr_2fr]">
      <Suspense fallback={<RowSkeleton />}>
        <Friends />
      </Suspense>
      <Suspense fallback={<RowSkeleton />}>
        <Announced user={user ?? null} />
      </Suspense>
    </div>
  );
}

export default function Home() {
  return (
    <div className="page-width pb-10">
      <h1 className="sr-only">Games and friends activity</h1>
      <Suspense fallback={null}>
        <GuestLine />
      </Suspense>
      <Suspense fallback={<TileSkeleton />}>
        <GameRow list="popular" title="Trending now" href="/games" />
      </Suspense>
      <Suspense fallback={<TileSkeleton />}>
        <GameRow list="new" title="New releases" href="/games?list=new" showDate />
      </Suspense>
      <Suspense fallback={<RowSkeleton />}>
        <Lower />
      </Suspense>
    </div>
  );
}
