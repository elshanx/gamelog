import { SourceBackdrop } from "@/components/source-backdrop";
import { backdropFor, type BackdropGame } from "@/lib/backdrop-image";

export function GameRoom({ game }: { game: BackdropGame | undefined }) {
  return <SourceBackdrop source={backdropFor(game)} />;
}
