import type { ReactNode } from "react";
import { GameCover } from "@/components/game-cover";
import { Button } from "@/components/ui/button";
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
    <ul className="-mx-1 min-h-40 flex-auto! overflow-y-auto overscroll-contain p-1">
      {games.map(({ slug, name, coverUrl }) => {
        const chosen = picks.some((pick) => pick.slug === slug);
        return (
          <li key={slug}>
            <Button
              variant="ghost"
              className="min-h-13 w-full justify-start gap-3 py-1 pr-3 pl-2 text-left font-normal aria-disabled:cursor-default aria-disabled:opacity-60 aria-pressed:bg-primary aria-pressed:text-primary-foreground pointer-fine:min-h-13"
              aria-pressed={chosen}
              aria-disabled={full && !chosen}
              onClick={() => onToggle({ slug, name, coverUrl })}
            >
              <GameCover name={name} coverUrl={coverUrl} sizes="2rem" className="w-8 rounded-sm!" />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span aria-hidden="true" className="text-sm font-bold">
                {chosen ? "Chosen" : "Add"}
              </span>
            </Button>
          </li>
        );
      })}
      {children}
    </ul>
  );
}
