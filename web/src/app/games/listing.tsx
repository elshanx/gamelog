import { GameTiles, type TileViewer } from "@/components/game-tiles";
import { LoadError } from "@/components/load-error";
import { LIST_PAGE_SIZE, loadGameList } from "@/lib/games";
import { BROWSE, type BrowseTab } from "./browse";
import { CatalogPages } from "./catalog-pages";

export async function Listing({ tab, page, viewer }: { tab: BrowseTab; page: number; viewer: TileViewer }) {
  const { list, showDate } = BROWSE[tab];
  const games = await loadGameList(list, list === "all" ? page : 1);
  if (games === null) return <LoadError what="these games" />;
  if (games.length === 0) return <p className="py-6 text-mute">No games to show yet.</p>;
  return (
    <div className="pt-4">
      <GameTiles games={games} layout="grid" viewer={viewer} showDate={showDate} />
      {list === "all" && <CatalogPages page={page} full={games.length === LIST_PAGE_SIZE} />}
    </div>
  );
}
