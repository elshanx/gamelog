"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Backdrop } from "@/components/backdrop";
import { ThemeStyle } from "@/components/theme-style";
import { backdropFor, preloadBackdrop } from "@/lib/backdrop-image";
import { formatHearts } from "@/lib/log";
import type { Lane, SeeAllLinks, StageEntry, StageLanes } from "@/lib/stage";
import { useLayers } from "@/lib/use-layers";
import { Dock } from "./dock";
import { LANE_NAMES, LaneBar } from "./lane-bar";
import { EMPTY_LANES, EmptyDock, LaneEmpty } from "./lane-empty";
import { Spotlight } from "./spotlight";
import { useStage } from "./use-stage";
import { useLaneRefocus, useStageControls, useSwipe } from "./use-stage-controls";

function announcement(lane: Lane, entry: StageEntry | undefined): string {
  if (!entry) return EMPTY_LANES[lane].title;
  const { log, own } = entry;
  const by = own ? LANE_NAMES[lane] : `logged by ${log.user.displayName}`;
  const score = log.rating === null ? "" : `, ${formatHearts(log.rating)} of 5 hearts`;
  return `${log.game.name}, ${by}${score}`;
}

export function Stage({ lanes, hasLatest, seeAll }: { lanes: StageLanes; hasLatest: boolean; seeAll: SeeAllLinks }) {
  const { lane, search, entries, index, entry, select, move, showLane, moveLane } = useStage(lanes);
  const { layers, shown, markReady, settle } = useLayers(backdropFor(entry?.log.game));
  const router = useRouter();
  const swipe = useSwipe(move);
  const { stage, remember } = useLaneRefocus(lane);
  const stepLanes = (delta: number) => {
    remember();
    moveLane(delta);
  };
  const padConnected = useStageControls({
    previous: () => move(-1),
    next: () => move(1),
    previousLane: () => stepLanes(-1),
    nextLane: () => stepLanes(1),
    open: () => entry && router.push(`/games/${encodeURIComponent(entry.log.game.slug)}`),
  });

  useEffect(() => {
    [entries[index + 1], entries[index - 1]].forEach((neighbour) => neighbour && preloadBackdrop(neighbour.log.game));
  }, [entries, index]);

  return (
    <section ref={stage} className="stage" aria-label="Spotlight">
      <ThemeStyle theme={shown.theme} />
      <Backdrop layers={layers} onReady={markReady} onSettled={settle} />
      <div className="hero gutter" {...swipe}>
        {entry ? <Spotlight key={entry.log.id} entry={entry} /> : <LaneEmpty lane={lane} />}
      </div>
      <LaneBar lane={lane} search={search} padConnected={padConnected} hasLatest={hasLatest} seeAll={seeAll[lane]} onLane={showLane} />
      {entry ? <Dock key={lane} entries={entries} index={index} onSelect={select} /> : <EmptyDock />}
      <p aria-live="polite" className="sr-only">
        {announcement(lane, entry)}
      </p>
    </section>
  );
}
