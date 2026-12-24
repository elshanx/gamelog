import { MAX_RATING } from "@/lib/log";

type Box = { left: number; top: number; width: number; height: number };

export function ratingAt(clientX: number, { left, width }: Box): number {
  return Math.min(MAX_RATING, Math.max(1, Math.ceil(((clientX - left) / width) * MAX_RATING)));
}

export function tiltAt(clientX: number, clientY: number, { left, top, width, height }: Box) {
  return { x: (0.5 - (clientY - top) / height) * 10, y: ((clientX - left) / width - 0.5) * 22 };
}
