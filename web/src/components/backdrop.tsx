import Image from "next/image";
import type { CSSProperties } from "react";
import { HeartIcon } from "@/components/heart-icon";
import { themeVars } from "@/lib/theme";
import type { Layer } from "@/lib/use-layers";

type BackdropProps = { layers: Layer[]; onReady: (seq: number) => void; onSettled: (seq: number) => void };

export function Backdrop({ layers, onReady, onSettled }: BackdropProps) {
  return (
    <div aria-hidden="true" className="backdrop">
      {layers.map(({ seq, kind, theme, image, ready }) => (
        <div
          key={seq}
          className="art-layer"
          data-kind={kind}
          data-ready={ready}
          style={themeVars(theme) as CSSProperties}
          onAnimationEnd={(event) => event.target === event.currentTarget && onSettled(seq)}
        >
          {image && (
            <Image {...image} alt="" fetchPriority={seq === 0 ? "high" : "auto"} onLoad={() => onReady(seq)} onError={() => onReady(seq)} />
          )}
          <div className="scrim" />
          {kind === "plain" && <HeartIcon className="plain-heart" />}
        </div>
      ))}
    </div>
  );
}
