import { useEffect, useRef } from "react";
import type { StageEntry } from "@/lib/stage";
import { DockTile } from "./dock-tile";

type DockProps = { entries: StageEntry[]; index: number; onSelect: (index: number) => void };

function useDockScroll(index: number, count: number) {
  const rail = useRef<HTMLUListElement>(null);
  const settled = useRef(false);

  useEffect(() => {
    const node = rail.current;
    const tile = node?.children[index];
    if (!node || !(tile instanceof HTMLElement)) return;
    const animate = settled.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lead = node.clientWidth < 600 ? 0.38 : 0.3;
    if (node.contains(document.activeElement)) tile.querySelector("a")?.focus({ preventScroll: true });
    node.scrollTo({ left: tile.offsetLeft - node.clientWidth * lead, behavior: animate ? "smooth" : "instant" });
    settled.current = true;
  }, [index, count]);

  return rail;
}

export function Dock({ entries, index, onSelect }: DockProps) {
  const rail = useDockScroll(index, entries.length);
  return (
    <ul ref={rail} className="rail" aria-label="Logs, use left and right arrows">
      {entries.map((entry, position) => (
        <DockTile
          key={entry.log.id}
          entry={entry}
          side={position === index ? "current" : position < index ? "before" : "after"}
          eager={position < 8}
          onSelect={() => onSelect(position)}
        />
      ))}
    </ul>
  );
}
