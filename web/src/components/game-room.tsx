import { SourceBackdrop } from "@/components/source-backdrop";
import { ThemeStyle } from "@/components/theme-style";
import { backdropFor, type BackdropGame } from "@/lib/backdrop-image";

export function GameRoom({ game }: { game: BackdropGame | undefined }) {
  return (
    <>
      <ThemeStyle theme={game?.theme ?? null} />
      <SourceBackdrop source={backdropFor(game)} />
    </>
  );
}
