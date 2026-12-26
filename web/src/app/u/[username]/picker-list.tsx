import type { ReactNode } from "react";
import { GameCover } from "@/components/game-cover";
import { MAX_FAVOURITES, type FavouriteGame } from "@/lib/favourites";

type PickerListProps = {
  games: FavouriteGame[];
  picks: FavouriteGame[];
  onToggle: (game: FavouriteGame) => void;
  children: ReactNode;
};

export function PickerList({ games, picks, onToggle, children }: PickerListProps) {
  const full = picks.length >= MAX_FAVOURITES;
  return (
    <ul className="picker-list">
      {games.map(({ slug, name, coverUrl }) => {
        const chosen = picks.some((pick) => pick.slug === slug);
        return (
          <li key={slug}>
            <button
              type="button"
              className="picker-game"
              aria-pressed={chosen}
              aria-disabled={full && !chosen}
              onClick={() => onToggle({ slug, name, coverUrl })}
            >
              <GameCover name={name} coverUrl={coverUrl} sizes="2rem" className="w-8 rounded-sm!" />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span aria-hidden="true" className="text-sm font-bold">
                {chosen ? "Chosen" : "Add"}
              </span>
            </button>
          </li>
        );
      })}
      {children}
    </ul>
  );
}
