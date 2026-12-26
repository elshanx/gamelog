import type { Game } from "@/lib/games";
import { gameFacts } from "./game-info";

export function GameHead({ game }: { game: Game }) {
  return (
    <header>
      <h1 className="text-xl leading-tight font-bold tracking-tight wrap-anywhere md:text-[1.75rem]">{game.name}</h1>
      <p className="mt-1.5 text-mute">{gameFacts(game).join(" · ")}</p>
    </header>
  );
}
