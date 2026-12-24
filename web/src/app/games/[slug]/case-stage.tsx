"use client";

import { useLayoutEffect, useState, type PointerEvent, type ReactNode } from "react";
import { Case, type CaseGame } from "@/components/case";
import { buttonClass } from "@/components/class-names";
import { Icon } from "./icons";
import { tiltAt } from "./pointer";

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stand = event.currentTarget;
  const { x, y } = tiltAt(event.clientX, event.clientY, stand.getBoundingClientRect());
  stand.style.setProperty("--tilt-x", `${x}deg`);
  stand.style.setProperty("--tilt-y", `${y}deg`);
}

function level(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--tilt-x");
  event.currentTarget.style.removeProperty("--tilt-y");
}

export function CaseStage({ game, back }: { game: CaseGame; back: ReactNode }) {
  const [turned, setTurned] = useState(false);
  const turn = () => setTurned((current) => !current);
  useLayoutEffect(() => () => setTurned(false), []);
  return (
    <div className="case-slot">
      <div className="case-stand" onClick={turn} onPointerMove={tilt} onPointerLeave={level}>
        <Case game={game} turned={turned} back={back} eager />
      </div>
      <button type="button" className={buttonClass("secondary")} onClick={turn}>
        <Icon name="turn" />
        {turned ? "Show the cover" : "Turn the box over"}
      </button>
    </div>
  );
}
