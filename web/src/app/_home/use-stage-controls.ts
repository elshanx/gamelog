import { useEffect, useEffectEvent, useRef, type PointerEvent } from "react";
import { stageKeyAction, type Lane, type StageAction, type StageKeyContext } from "@/lib/stage";
import { useGamepad } from "@/lib/use-gamepad";

const USES_ARROWS =
  "input,textarea,select,[contenteditable='true'],[role='radiogroup'],[role='slider'],[role='tablist'],[role='menu'],[role='listbox'],dialog";

function keyContext(target: EventTarget | null): StageKeyContext {
  const element = target instanceof Element ? target : document.body;
  return {
    onDock: element.closest(".tile, .lane") !== null,
    onBody: element === document.body || element.id === "main",
    visible: window.scrollY < window.innerHeight / 3,
    blocked: element.closest(USES_ARROWS) !== null || document.querySelector("dialog[open]") !== null,
  };
}

export function useStageControls(actions: Record<StageAction, () => void>): boolean {
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const action = stageKeyAction(event.key, keyContext(event.target));
    if (!action) return;
    event.preventDefault();
    actions[action]();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const fromPad = (action: StageAction) => () => {
    const { visible, blocked } = keyContext(document.activeElement);
    if (visible && !blocked) actions[action]();
  };

  return useGamepad({
    previous: fromPad("previous"),
    next: fromPad("next"),
    previousLane: fromPad("previousLane"),
    nextLane: fromPad("nextLane"),
    open: fromPad("open"),
  });
}

export function useSwipe(move: (delta: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: ({ pointerType, clientX, clientY }: PointerEvent) => {
      start.current = pointerType === "mouse" ? null : { x: clientX, y: clientY };
    },
    onPointerUp: ({ clientX, clientY }: PointerEvent) => {
      if (!start.current) return;
      const dx = clientX - start.current.x;
      const dy = clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
    },
  };
}

export function useLaneRefocus(lane: Lane) {
  const stage = useRef<HTMLElement>(null);
  const pending = useRef(false);

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const tile = stage.current?.querySelector<HTMLElement>(".tile[data-side='current'] a");
    (tile ?? stage.current?.querySelector<HTMLElement>(".lane[aria-current]"))?.focus({ preventScroll: true });
  }, [lane]);

  const remember = () => {
    pending.current = Boolean(document.activeElement?.closest(".tile, .lane"));
  };

  return { stage, remember };
}
