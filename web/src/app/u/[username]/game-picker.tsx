import { useState } from "react";
import { fieldClass } from "@/components/class-names";
import { GameCover } from "@/components/game-cover";
import { filterGames, MAX_FAVOURITES, type FavouriteGame } from "@/lib/favourites";

type PickerProps = { games: FavouriteGame[]; picks: FavouriteGame[]; onToggle: (game: FavouriteGame) => void };

export function GamePicker({ games, picks, onToggle }: PickerProps) {
  const [query, setQuery] = useState("");
  if (games.length === 0) return <p className="py-3 text-mute">Log a game first, then pick it here.</p>;
  const shown = filterGames(games, query);
  const full = picks.length >= MAX_FAVOURITES;
  return (
    <>
      <label className="block">
        <span className="sr-only">Filter your games</span>
        <input
          type="search"
          className={fieldClass}
          placeholder="Filter your games"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <p role="status" className="text-sm text-mute">
        {full ? "Four chosen. Remove one to add another." : `${picks.length} of ${MAX_FAVOURITES} chosen.`}
      </p>
      <ul className="picker-list">
        {shown.map((game) => {
          const chosen = picks.some(({ slug }) => slug === game.slug);
          return (
            <li key={game.slug}>
              <button
                type="button"
                className="picker-game"
                aria-pressed={chosen}
                aria-disabled={full && !chosen}
                onClick={() => onToggle(game)}
              >
                <GameCover name={game.name} coverUrl={game.coverUrl} sizes="2rem" className="w-8 rounded-sm!" />
                <span className="min-w-0 flex-1 truncate">{game.name}</span>
                <span aria-hidden="true" className="text-sm font-bold">
                  {chosen ? "Chosen" : "Add"}
                </span>
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="py-3 text-mute">No game of yours matches that.</li>}
      </ul>
    </>
  );
}
