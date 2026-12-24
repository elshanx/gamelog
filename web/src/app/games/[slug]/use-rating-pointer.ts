import { useRef, useState, type PointerEvent } from "react";
import { ratingAt } from "./pointer";

const DRAG_START = 8;

export function useRatingPointer(onChange: (rating: number) => void) {
  const [preview, setPreview] = useState<number | null>(null);
  const press = useRef<{ x: number; dragging: boolean } | null>(null);
  const valueOf = (event: PointerEvent) => ratingAt(event.clientX, event.currentTarget.getBoundingClientRect());

  const drag = (event: PointerEvent, current: { dragging: boolean }) => {
    current.dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    onChange(valueOf(event));
  };

  return {
    preview,
    handlers: {
      onPointerDown(event: PointerEvent) {
        if (event.button !== 0) return;
        press.current = { x: event.clientX, dragging: false };
        if (event.pointerType === "mouse") drag(event, press.current);
      },
      onPointerMove(event: PointerEvent) {
        const current = press.current;
        if (current && (current.dragging || Math.abs(event.clientX - current.x) > DRAG_START)) drag(event, current);
        else if (!current && event.pointerType === "mouse") setPreview(valueOf(event));
      },
      onPointerUp(event: PointerEvent) {
        if (press.current && !press.current.dragging) onChange(valueOf(event));
        press.current = null;
        setPreview(null);
      },
      onPointerCancel() {
        press.current = null;
        setPreview(null);
      },
      onPointerLeave() {
        setPreview(null);
      },
    },
  };
}
