"use client";

import { Backdrop } from "@/components/backdrop";
import type { BackdropSource } from "@/lib/backdrop-image";
import { useLayers } from "@/lib/use-layers";

export function SourceBackdrop({ source }: { source: BackdropSource }) {
  const { layers, markReady, settle } = useLayers(source);
  return <Backdrop layers={layers} onReady={markReady} onSettled={settle} />;
}
