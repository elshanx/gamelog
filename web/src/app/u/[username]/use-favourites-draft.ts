import { useState, useTransition } from "react";
import { moveFavourite, toggleFavourite, type FavouriteGame } from "@/lib/favourites";
import { saveFavouritesAction } from "./actions";

const SAVE_FAILED = "Couldn’t save. Your picks are still here, so try again.";

export function useFavouritesDraft(saved: FavouriteGame[]) {
  const [picks, setPicks] = useState(saved);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return {
    picks,
    error,
    pending,
    begin: () => {
      if (!error) setPicks(saved);
    },
    discard: () => setError(null),
    toggle: (game: FavouriteGame) => setPicks((current) => toggleFavourite(current, game)),
    move: (index: number, delta: number) => setPicks((current) => moveFavourite(current, index, delta)),
    save: (onSaved: () => void) =>
      startTransition(async () => {
        const failure = await saveFavouritesAction(picks.map(({ slug }) => slug)).catch(() => SAVE_FAILED);
        setError(failure);
        if (!failure) onSaved();
      }),
  };
}

export type FavouritesDraft = ReturnType<typeof useFavouritesDraft>;
