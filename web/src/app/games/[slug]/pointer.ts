import { MAX_RATING } from "@/lib/log";

type Box = { left: number; top: number; width: number; height: number };

export function ratingAt(clientX: number, { left, width }: Box): number {
  return Math.min(MAX_RATING, Math.max(1, Math.ceil(((clientX - left) / width) * MAX_RATING)));
}
