import { plural } from "@/lib/format";
import { firstParam } from "@/lib/params";
import { MAX_QUERY_LENGTH } from "@/lib/validation";
import { findGames } from "./find-games";
import { loadShelves } from "./load-shelves";
import { parseQuery } from "./query";
import { SearchNotice } from "./search-notice";
import { SearchStage } from "./search-stage";
import { SearchUnavailable } from "./search-unavailable";

function TooLong() {
  return (
    <SearchNotice title="That title is too long">
      <p>Search with {MAX_QUERY_LENGTH} characters or fewer. The first few words of a title are usually enough.</p>
    </SearchNotice>
  );
}

function NoMatches({ text }: { text: string }) {
  return (
    <SearchNotice title="No games found">
      <p className="wrap-anywhere">Nothing matches “{text}”. Check the spelling, or try fewer words from the title.</p>
    </SearchNotice>
  );
}

async function Matches({ text }: { text: string }) {
  const games = await findGames(text);
  if (games === "unavailable") return <SearchUnavailable />;
  if (games === "invalid") return <TooLong />;
  if (games.length === 0) return <NoMatches text={text} />;
  return <SearchStage key={text} shelves={[{ title: `${plural(games.length, "game")} for “${text}”`, games }]} />;
}

async function FirstScreen() {
  const shelves = await loadShelves();
  if (shelves.length > 0) return <SearchStage shelves={shelves} />;
  return (
    <SearchNotice title="Find your next game">
      <p>Type part of a title, then press Enter.</p>
    </SearchNotice>
  );
}

export async function Results({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const query = parseQuery(firstParam((await searchParams).q));
  if (query.kind === "blank") return <FirstScreen />;
  return query.kind === "too-long" ? <TooLong /> : <Matches text={query.text} />;
}
