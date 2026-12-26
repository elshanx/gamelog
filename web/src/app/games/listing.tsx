import { GameTiles, type TileViewer } from "@/components/game-tiles";
import { LoadError } from "@/components/load-error";
import { loadGameList } from "@/lib/games";
import { BROWSE, type BrowseTab } from "./browse";

export async function Listing({ tab, viewer }: { tab: BrowseTab; viewer: TileViewer }) {
  const { list, showDate } = BROWSE[tab];
  const games = await loadGameList(list);
  if (games === null) return <LoadError what="these games" />;
  if (games.length === 0) return <p className="py-6 text-mute">No games to show yet.</p>;
  return (
    <div className="pt-4">
      <GameTiles games={games} layout="grid" viewer={viewer} showDate={showDate} />
    </div>
  );
}
