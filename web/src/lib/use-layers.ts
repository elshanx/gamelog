import { useState } from "react";
import type { BackdropSource } from "@/lib/backdrop-image";

export type Layer = BackdropSource & { seq: number; ready: boolean };

export function useLayers(source: BackdropSource) {
  const [layers, setLayers] = useState<Layer[]>(() => [{ ...source, seq: 0, ready: true }]);
  const top = layers[layers.length - 1];

  if (top.key !== source.key) {
    const settled = layers.filter((layer) => layer.ready).slice(-2);
    const alreadyShown = settled.at(-1)?.key === source.key;
    setLayers(alreadyShown ? settled : [...settled, { ...source, seq: top.seq + 1, ready: source.image === null }]);
  }

  const markReady = (seq: number) =>
    setLayers((current) => current.map((layer) => (layer.seq === seq ? { ...layer, ready: true } : layer)));

  const settle = (seq: number) => setLayers((current) => current.filter((layer) => layer.seq >= seq));

  return { layers, shown: layers.findLast((layer) => layer.ready) ?? top, markReady, settle };
}
