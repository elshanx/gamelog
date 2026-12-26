import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_FAVOURITES, type FavouriteGame } from "@/lib/favourites";
import type { GamePage } from "@/lib/social";
import { PickerList } from "./picker-list";
import { useGameSearch } from "./use-game-search";

type PickerProps = { games: GamePage; picks: FavouriteGame[]; onToggle: (game: FavouriteGame) => void };

export function GamePicker({ games: firstPage, picks, onToggle }: PickerProps) {
  const { games, total, query, pending, failed, search, more } = useGameSearch(firstPage);
  if (firstPage.total === 0) return <p className="py-3 text-mute">Log a game first, then pick it here.</p>;
  const full = picks.length >= MAX_FAVOURITES;
  return (
    <>
      <Label className="block font-normal">
        <span className="sr-only">Search your games</span>
        <Input
          type="search"
          placeholder="Search your games"
          maxLength={100}
          value={query}
          onChange={(event) => search(event.target.value)}
        />
      </Label>
      <p role="status" className="text-sm text-mute">
        {full ? "Four chosen. Remove one to add another." : `${picks.length} of ${MAX_FAVOURITES} chosen.`}
        {failed && " Search failed. Type again to retry."}
      </p>
      <PickerList games={games} picks={picks} onToggle={onToggle}>
        {games.length === 0 && !pending && <li className="py-3 text-mute">No game of yours matches that.</li>}
        {games.length < total && (
          <li className="py-2 text-center">
            <Button variant="secondary" aria-disabled={pending} onClick={() => !pending && more()}>
              {pending ? "Loading" : "Show more"}
            </Button>
          </li>
        )}
      </PickerList>
    </>
  );
}
