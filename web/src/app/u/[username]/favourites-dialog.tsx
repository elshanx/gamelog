import { buttonClass } from "@/components/class-names";
import { FormError } from "@/components/form-error";
import type { FavouriteGame } from "@/lib/favourites";
import { FavouriteSlots } from "./favourite-slots";
import { GamePicker } from "./game-picker";
import type { FavouritesDraft } from "./use-favourites-draft";

type FavouritesDialogProps = { games: FavouriteGame[]; draft: FavouritesDraft; onClose: () => void };

const showAsModal = (dialog: HTMLDialogElement | null) => {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.focus();
};

const closeDialog = (from: HTMLElement) => from.closest("dialog")?.close();

export function FavouritesDialog({ games, draft, onClose }: FavouritesDialogProps) {
  return (
    <dialog ref={showAsModal} tabIndex={-1} className="picker" aria-labelledby="picker-title" onClose={onClose}>
      <h2 id="picker-title" className="text-lg font-bold">
        Your four favourites
      </h2>
      <p className="text-sm text-mute">They show at the top of your profile, in this order.</p>
      <FavouriteSlots picks={draft.picks} onMove={draft.move} onRemove={draft.toggle} />
      <FormError message={draft.error} />
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className={buttonClass("quiet")}
          onClick={(event) => {
            draft.discard();
            closeDialog(event.currentTarget);
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          className={buttonClass("primary")}
          aria-disabled={draft.pending}
          onClick={({ currentTarget }) => !draft.pending && draft.save(() => closeDialog(currentTarget))}
        >
          {draft.pending ? "Saving" : "Save favourites"}
        </button>
      </div>
      <GamePicker games={games} picks={draft.picks} onToggle={draft.toggle} />
    </dialog>
  );
}
