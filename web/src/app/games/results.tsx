import { GameTiles, type TileViewer } from "@/components/game-tiles";
import { LoadError } from "@/components/load-error";
import { Section } from "@/components/section";
import { plural } from "@/lib/format";
import { MAX_QUERY_LENGTH } from "@/lib/validation";
import { findGames } from "./find-games";
import type { SearchQuery } from "./query";

const TOO_LONG = `Search with ${MAX_QUERY_LENGTH} characters or fewer. The first few words of a title are usually enough.`;

export async function Results({ query, viewer }: { query: SearchQuery & { kind: "ok" | "too-long" }; viewer: TileViewer }) {
  const games = query.kind === "ok" ? await findGames(query.text) : "invalid";
  if (games === "invalid") return <p className="py-6 text-mute">{TOO_LONG}</p>;
  if (games === "unavailable") return <LoadError what="search results" />;
  const text = query.kind === "ok" ? query.text : "";
  if (games.length === 0) {
    return <p className="py-6 wrap-anywhere text-mute">No games match “{text}”. Check the spelling or try fewer words.</p>;
  }
  return (
    <Section title={`${plural(games.length, "game")} for “${text}”`}>
      <GameTiles games={games} layout="grid" viewer={viewer} showDate />
    </Section>
  );
}
