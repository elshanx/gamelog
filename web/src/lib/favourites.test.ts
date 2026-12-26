import { moveFavourite, toggleFavourite, type FavouriteGame } from "@/lib/favourites";

const game = (slug: string, name = slug): FavouriteGame => ({ slug, name, coverUrl: "" });

const four = ["a", "b", "c", "d"].map((slug) => game(slug));

const slugs = (games: FavouriteGame[]) => games.map(({ slug }) => slug);

describe("toggleFavourite", () => {
  it("adds a game at the end", () => {
    expect(slugs(toggleFavourite(four.slice(0, 2), game("z")))).toEqual(["a", "b", "z"]);
  });

  it("removes a chosen game", () => {
    expect(slugs(toggleFavourite(four, game("b")))).toEqual(["a", "c", "d"]);
  });

  it("stops at four", () => {
    expect(toggleFavourite(four, game("z"))).toBe(four);
  });
});

describe("moveFavourite", () => {
  it("swaps a game with its neighbour", () => {
    expect(slugs(moveFavourite(four, 1, -1))).toEqual(["b", "a", "c", "d"]);
    expect(slugs(moveFavourite(four, 1, 1))).toEqual(["a", "c", "b", "d"]);
  });

  it.each([
    [0, -1],
    [3, 1],
  ])("stays put past the end (%i, %i)", (index, delta) => {
    expect(moveFavourite(four, index, delta)).toBe(four);
  });
});
