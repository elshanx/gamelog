export type PadAction = "open" | "back" | "previousLane" | "nextLane" | "previous" | "next";

const BUTTONS: Record<number, PadAction> = {
  0: "open",
  1: "back",
  4: "previousLane",
  5: "nextLane",
  12: "previousLane",
  13: "nextLane",
  14: "previous",
  15: "next",
};

const FIRST_REPEAT_MS = 340;
const NEXT_REPEAT_MS = 130;
const ONCE: PadAction[] = ["open", "back"];

type PadState = { buttons: readonly { pressed: boolean }[]; axes: readonly number[] };

export function padActions({ buttons, axes }: PadState): PadAction[] {
  const active = new Set<PadAction>();
  for (const [index, action] of Object.entries(BUTTONS)) {
    if (buttons[Number(index)]?.pressed) active.add(action);
  }
  const [x = 0, y = 0] = axes;
  if (Math.abs(x) > 0.55) active.add(x < 0 ? "previous" : "next");
  if (Math.abs(y) > 0.7) active.add(y < 0 ? "previousLane" : "nextLane");
  return [...active];
}

export function dueActions(held: Map<PadAction, number>, active: PadAction[], now: number): PadAction[] {
  for (const action of held.keys()) {
    if (!active.includes(action)) held.delete(action);
  }
  return active.filter((action) => {
    const due = held.get(action);
    if (due !== undefined && (now < due || ONCE.includes(action))) return false;
    held.set(action, now + (due === undefined ? FIRST_REPEAT_MS : NEXT_REPEAT_MS));
    return true;
  });
}
