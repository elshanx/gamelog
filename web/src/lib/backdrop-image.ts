import { getImageProps, type ImageProps } from "next/image";
import type { GameSummary } from "@/lib/games";
import type { Theme } from "@/lib/theme";

const ART_SIZES = "(max-width: 760px) 260vw, 100vw";

export type BackdropSource = {
  key: string;
  kind: "art" | "cover" | "plain";
  theme: Theme | null;
  image: ImageProps | null;
};

export type BackdropGame = Pick<GameSummary, "slug" | "theme" | "artworkUrl" | "coverUrl">;

function backdropImage({ artworkUrl, coverUrl }: BackdropGame): Pick<BackdropSource, "kind" | "image"> {
  if (artworkUrl) {
    return { kind: "art", image: { src: artworkUrl, alt: "", width: 1920, height: 1080, sizes: ART_SIZES, loading: "eager" } };
  }
  if (coverUrl) return { kind: "cover", image: { src: coverUrl, alt: "", width: 64, height: 91, loading: "eager" } };
  return { kind: "plain", image: null };
}

export function backdropFor(game: BackdropGame | undefined): BackdropSource {
  if (!game) return { key: "none", kind: "plain", theme: null, image: null };
  return { key: game.slug, theme: game.theme, ...backdropImage(game) };
}

export function preloadBackdrop(game: BackdropGame) {
  const { image } = backdropFor(game);
  if (!image) return;
  const { src, srcSet, sizes } = getImageProps(image).props;
  const preload = new window.Image();
  if (sizes) preload.sizes = sizes;
  if (srcSet) preload.srcset = srcSet;
  preload.src = src;
  preload.decode().catch(() => undefined);
}
