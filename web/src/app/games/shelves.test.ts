import type { GameSummary } from "@/lib/games";
import { firstShelves } from "./shelves";

const games = (...slugs: string[]) => slugs.map((slug) => ({ slug }) as GameSummary);

const slugs = (shelf: { games: GameSummary[] }) => shelf.games.map(({ slug }) => slug);

describe("firstShelves", () => {
  it("shows your games, then your friends' games without repeats", () => {
    const [own, friends] = firstShelves(games("a", "b", "a"), games("b", "c"), games("z"));

    expect(slugs(own)).toEqual(["a", "b"]);
    expect(slugs(friends)).toEqual(["c"]);
  });

  it("caps a shelf at six games", () => {
    expect(firstShelves(games("a", "b", "c", "d", "e", "f", "g"), [], [])[0].games).toHaveLength(6);
  });

  it("offers starting points only when there is nothing personal", () => {
    expect(firstShelves([], [], games("z")).map(({ title }) => title)).toEqual(["Good places to start"]);
    expect(firstShelves([], games("c"), games("z"))).toHaveLength(1);
    expect(firstShelves([], [], [])).toEqual([]);
  });
});
