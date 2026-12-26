import { GameCover } from "@/components/game-cover";
import type { FavouriteGame } from "@/lib/favourites";
import { IconButton } from "./icon-button";

type SlotsProps = {
  picks: FavouriteGame[];
  onMove: (index: number, delta: number) => void;
  onRemove: (game: FavouriteGame) => void;
};

const refocus = (button: HTMLButtonElement) => requestAnimationFrame(() => button.focus());

export function FavouriteSlots({ picks, onMove, onRemove }: SlotsProps) {
  if (picks.length === 0) return <p className="py-3 text-mute">None picked yet. Choose from your games below.</p>;
  return (
    <ol className="grid grid-cols-1 gap-1.5" aria-label="Chosen favourites, in order">
      {picks.map((game, index) => (
        <li key={game.slug} className="flex items-center gap-2 rounded-md bg-tint py-1 pr-1 pl-2 sm:gap-3">
          <GameCover name={game.name} coverUrl={game.coverUrl} sizes="2rem" className="w-8 rounded-sm!" />
          <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold wrap-anywhere sm:text-base">{game.name}</span>
          <span className="flex">
            <IconButton
              icon="earlier"
              label={`Move ${game.name} earlier`}
              off={index === 0}
              onClick={(button) => {
                onMove(index, -1);
                refocus(button);
              }}
            />
            <IconButton
              icon="later"
              label={`Move ${game.name} later`}
              off={index === picks.length - 1}
              onClick={(button) => {
                onMove(index, 1);
                refocus(button);
              }}
            />
            <IconButton
              icon="close"
              label={`Remove ${game.name}`}
              onClick={(button) => {
                button.closest('[role="dialog"]')?.querySelector("input")?.focus();
                onRemove(game);
              }}
            />
          </span>
        </li>
      ))}
    </ol>
  );
}
