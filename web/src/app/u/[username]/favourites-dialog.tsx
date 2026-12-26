import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { GamePage } from "@/lib/social";
import { FavouriteSlots } from "./favourite-slots";
import { GamePicker } from "./game-picker";
import type { FavouritesDraft } from "./use-favourites-draft";

type FavouritesDialogProps = { games: GamePage; draft: FavouritesDraft; onClose: () => void };

export function FavouritesDialog({ games, draft, onClose }: FavouritesDialogProps) {
  return (
    <DialogContent>
      <DialogTitle>Your four favourites</DialogTitle>
      <DialogDescription>They show at the top of your profile, in this order.</DialogDescription>
      <FavouriteSlots picks={draft.picks} onMove={draft.move} onRemove={draft.toggle} />
      <FormError message={draft.error} />
      <div className="flex flex-wrap justify-end gap-2">
        <DialogClose render={<Button variant="ghost" />} onClick={draft.discard}>
          Cancel
        </DialogClose>
        <Button aria-disabled={draft.pending} onClick={() => !draft.pending && draft.save(onClose)}>
          {draft.pending ? "Saving" : "Save favourites"}
        </Button>
      </div>
      <GamePicker games={games} picks={draft.picks} onToggle={draft.toggle} />
    </DialogContent>
  );
}
