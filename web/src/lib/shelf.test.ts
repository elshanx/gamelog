import { leadGame, parseSort, shelfGroups, sortGames, toShelfGame, type ShelfGame } from "@/lib/shelf";
import type { Library, Log } from "@/lib/social";

function game(name: string, rating: number | null, date = "2026-03-01T00:00:00Z"): ShelfGame {
  return { slug: name.toLowerCase(), name, coverUrl: "", artworkUrl: "", theme: null, rating, date, review: "" };
}

const names = (games: ShelfGame[]) => games.map(({ name }) => name);

describe("parseSort", () => {
  it.each([
    ["rating", "rating"],
    ["title", "title"],
    ["recent", "recent"],
    ["hours", "recent"],
    [undefined, "recent"],
  ])("reads %s as %s", (value, sort) => {
    expect(parseSort(value)).toBe(sort);
  });
});

describe("toShelfGame", () => {
  const log = {
    rating: 7,
    review: "word ".repeat(200),
    playedAt: null,
    updatedAt: "2025-01-02T00:00:00Z",
    game: { id: 1, slug: "a", name: "A", coverUrl: "c", artworkUrl: "art", theme: null, releaseYear: null },
  } as Log;

  it("keeps only what the shelf shows and shortens the review", () => {
    const shelved = toShelfGame(log);

    expect(shelved.review.length).toBeLessThanOrEqual(241);
    expect(shelved.review.endsWith("…")).toBe(true);
    expect(shelved).toMatchObject({ slug: "a", rating: 7, date: log.updatedAt });
    expect(shelved).not.toHaveProperty("id");
  });

  it("prefers the date the game was played", () => {
    expect(toShelfGame({ ...log, playedAt: "2024-05-05T00:00:00Z" }).date).toBe("2024-05-05T00:00:00Z");
  });
});

describe("sortGames", () => {
  const games = [game("Zelda 10", 4), game("Celeste", null), game("Zelda 2", 10)];

  it("keeps the API order for recent", () => {
    expect(names(sortGames(games, "recent"))).toEqual(["Zelda 10", "Celeste", "Zelda 2"]);
  });

  it("orders titles with numbers in counting order", () => {
    expect(names(sortGames(games, "title"))).toEqual(["Celeste", "Zelda 2", "Zelda 10"]);
  });

  it("puts the highest rating first and unrated games last", () => {
    expect(names(sortGames(games, "rating"))).toEqual(["Zelda 2", "Zelda 10", "Celeste"]);
  });
});

describe("shelfGroups", () => {
  it("groups recent games by year", () => {
    const games = [game("A", 1, "2026-12-31T23:00:00Z"), game("B", 1), game("C", 1, "2025-06-01T00:00:00Z")];

    expect(shelfGroups(games, "recent").map(({ label, games: shelf }) => [label, names(shelf)])).toEqual([
      ["2026", ["A", "B"]],
      ["2025", ["C"]],
    ]);
  });

  it("labels rating groups in hearts", () => {
    const games = [game("A", 2), game("B", 9), game("C", null)];

    expect(shelfGroups(games, "rating").map(({ label }) => label)).toEqual(["4.5 hearts", "1 heart", "Not rated"]);
  });

  it("has no groups without games", () => {
    expect(shelfGroups([], "title")).toEqual([]);
  });
});

describe("leadGame", () => {
  const backdrop = (slug: string) => ({ slug, coverUrl: "", artworkUrl: "", theme: null });
  const library = (playing: string[], played: string[]) =>
    ({
      playing: { items: playing.map((name) => ({ game: backdrop(name) })) },
      played: { items: played.map((name) => ({ game: backdrop(name) })) },
    }) as unknown as Library;

  it.each([
    [["Favourite"], ["Playing"], ["Played"], "Favourite"],
    [[], ["Playing"], ["Played"], "Playing"],
    [[], [], ["Played"], "Played"],
    [[], [], [], undefined],
  ])("picks from favourites %j, playing %j, played %j", (favourites, playing, played, expected) => {
    expect(leadGame(favourites.map(backdrop), library(playing, played))?.slug).toBe(expected);
  });

  it("has nothing for a missing library", () => {
    expect(leadGame([], null)).toBeUndefined();
  });
});
