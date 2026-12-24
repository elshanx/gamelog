import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { dueActions, padActions, type PadAction } from "@/lib/gamepad";

const EVENTS = ["gamepadconnected", "gamepaddisconnected"] as const;

function subscribe(onChange: () => void) {
  EVENTS.forEach((event) => window.addEventListener(event, onChange));
  return () => EVENTS.forEach((event) => window.removeEventListener(event, onChange));
}

function connectedPads(): Gamepad[] {
  return (navigator.getGamepads?.() ?? []).filter((pad) => pad !== null);
}

const isConnected = () => connectedPads().length > 0;

const notOnServer = () => false;

export function useGamepad(handlers: Partial<Record<PadAction, () => void>>): boolean {
  const connected = useSyncExternalStore(subscribe, isConnected, notOnServer);
  const act = useEffectEvent((action: PadAction) => handlers[action]?.());

  useEffect(() => {
    if (!connected) return;
    const held = new Map<PadAction, number>();
    let frame = requestAnimationFrame(function poll(now) {
      dueActions(held, connectedPads().flatMap(padActions), now).forEach((action) => act(action));
      frame = requestAnimationFrame(poll);
    });
    return () => cancelAnimationFrame(frame);
  }, [connected]);

  return connected;
}
