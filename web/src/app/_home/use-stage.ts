import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { laneHref, parseLane, stepIndex, stepLane, type Lane, type StageLanes } from "@/lib/stage";

export function useStage(lanes: StageLanes) {
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const lane = parseLane(searchParams.get("lane"));
  const [focused, setFocused] = useState<Partial<Record<Lane, number>>>({});
  const entries = lanes[lane];
  const indexOf = (logId: number | undefined) => Math.max(0, entries.findIndex((entry) => entry.log.id === logId));
  const index = indexOf(focused[lane]);

  const select = (next: number) => {
    const target = entries[next];
    if (target) setFocused((current) => ({ ...current, [lane]: target.log.id }));
  };

  const move = (delta: number) =>
    setFocused((current) => {
      const target = entries[stepIndex(indexOf(current[lane]), delta, entries.length)];
      return target ? { ...current, [lane]: target.log.id } : current;
    });

  const showLane = (next: Lane) => window.history.replaceState(null, "", laneHref(next, search));

  const moveLane = (delta: number) => showLane(stepLane(lane, delta));

  return { lane, search, entries, index, entry: entries[index], select, move, showLane, moveLane };
}
