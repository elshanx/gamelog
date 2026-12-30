"use client";

import { useState, type ComponentProps } from "react";
import { ScrollRow } from "@/components/scroll-row";
import { Button } from "@/components/ui/button";

const SIDES = [
  { step: -1, edge: "atStart", label: "Scroll back", arrow: "M10 3 5 8l5 5", place: "left-1" },
  { step: 1, edge: "atEnd", label: "Scroll forward", arrow: "m6 3 5 5-5 5", place: "right-1" },
] as const;

export function ScrollRail(props: ComponentProps<"ul">) {
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  function measure(element: HTMLUListElement) {
    const atStart = element.scrollLeft <= 1;
    const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
    setEdges((current) => (current.atStart === atStart && current.atEnd === atEnd ? current : { atStart, atEnd }));
  }

  function attach(element: HTMLDivElement | null) {
    const row = element?.querySelector("ul");
    if (!row) return;
    setList(row);
    const observer = new ResizeObserver(() => measure(row));
    observer.observe(row);
    return () => observer.disconnect();
  }

  return (
    <div ref={attach} className="relative">
      <ScrollRow {...props} onScroll={(event) => measure(event.currentTarget)} />
      {SIDES.filter(({ edge }) => !edges[edge]).map(({ step, label, arrow, place }) => (
        <Button
          key={label}
          variant="secondary"
          size="icon"
          aria-label={label}
          onClick={() => list?.scrollBy({ left: step * list.clientWidth * 0.8, behavior: "smooth" })}
          className={`absolute top-16 hidden rounded-full! px-0 pointer-fine:flex ${place}`}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-2">
            <path d={arrow} />
          </svg>
        </Button>
      ))}
    </div>
  );
}
