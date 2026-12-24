import { ClampedText } from "@/components/clamped-text";
import { Hearts } from "@/components/hearts";
import type { StageEntry } from "@/lib/stage";

export function Voice({ entry: { log, voice } }: { entry: StageEntry }) {
  const source = log.review ? log : voice;
  if (!source) return null;
  return (
    <blockquote className="voice">
      <ClampedText text={source.review} clamp="line-clamp-3" openClass="max-h-[34svh] overflow-y-auto" />
      {source !== log && (
        <footer className="mt-1.5 flex items-center gap-2.5 text-[0.9375rem] text-mute wrap-anywhere">
          {source.user.displayName}
          {source.rating !== null && <Hearts rating={source.rating} size="s" />}
        </footer>
      )}
    </blockquote>
  );
}
