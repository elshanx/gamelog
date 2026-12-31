import { Autocomplete } from "@base-ui/react/autocomplete";
import Link from "next/link";
import { GameCover } from "@/components/game-cover";
import type { GameSummary } from "@/lib/games";
import { gameHref } from "@/lib/params";

export function SearchSuggestions({ games, onPick }: { games: GameSummary[]; onPick: () => void }) {
  if (games.length === 0) return null;
  return (
    <Autocomplete.Portal>
      <Autocomplete.Positioner sideOffset={4} className="z-50">
        <Autocomplete.Popup className="max-h-(--available-height) w-(--anchor-width) min-w-72 overflow-y-auto rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_-12px_var(--shade)] outline-none motion-pop">
          <Autocomplete.List>
            {games.map((game) => (
              <Autocomplete.Item
                key={game.id}
                value={game}
                onClick={onPick}
                render={<Link href={gameHref(game.slug)} />}
                className="flex items-center gap-3 rounded-md p-1.5 data-highlighted:bg-accent"
              >
                <GameCover name={game.name} coverUrl={game.coverUrl} sizes="2rem" className="w-8 shrink-0 text-sm!" />
                <span className="line-clamp-2 min-w-0 font-semibold">{game.name}</span>
                {game.releaseYear !== null && <span className="ml-auto text-xs text-mute">{game.releaseYear}</span>}
              </Autocomplete.Item>
            ))}
          </Autocomplete.List>
        </Autocomplete.Popup>
      </Autocomplete.Positioner>
    </Autocomplete.Portal>
  );
}
