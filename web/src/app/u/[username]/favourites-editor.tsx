"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import type { FavouriteGame } from "@/lib/favourites";
import type { GamePage } from "@/lib/social";
import { useOverlay } from "@/lib/use-overlay";
import { FavouritesDialog } from "./favourites-dialog";
import { useFavouritesDraft } from "./use-favourites-draft";

export function FavouritesEditor({ saved, games }: { saved: FavouriteGame[]; games: GamePage }) {
  const { open, setOpen } = useOverlay();
  const draft = useFavouritesDraft(saved);
  return (
    <Dialog open={open} onOpenChange={setOpen} disablePointerDismissal>
      <DialogTrigger render={<Button variant="secondary" />} onClick={draft.begin}>
        Edit favourites
      </DialogTrigger>
      <FavouritesDialog games={games} draft={draft} onClose={() => setOpen(false)} />
    </Dialog>
  );
}
