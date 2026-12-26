"use client";

import { useState } from "react";
import { buttonClass } from "@/components/class-names";
import type { FavouriteGame } from "@/lib/favourites";
import type { GamePage } from "@/lib/social";
import { FavouritesDialog } from "./favourites-dialog";
import { useFavouritesDraft } from "./use-favourites-draft";

export function FavouritesEditor({ saved, games }: { saved: FavouriteGame[]; games: GamePage }) {
  const [open, setOpen] = useState(false);
  const draft = useFavouritesDraft(saved);
  return (
    <>
      <button
        type="button"
        className={buttonClass("secondary")}
        onClick={() => {
          draft.begin();
          setOpen(true);
        }}
      >
        Edit favourites
      </button>
      {open && <FavouritesDialog games={games} draft={draft} onClose={() => setOpen(false)} />}
    </>
  );
}
