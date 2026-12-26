import type { Game } from "@/lib/games";
import { averageHearts, description, gameFacts, gameMetadata } from "./game-info";

function game(changes: Partial<Game>): Game {
  return {
    name: "Hades",
    developer: "",
    releaseDate: null,
    releasePrecision: null,
    genres: [],
    platforms: [],
    summary: "",
    artworkUrl: "",
    coverUrl: "",
    ...changes,
  } as Game;
}

describe("gameFacts", () => {
  it("omits missing facts", () => {
    expect(gameFacts(game({}))).toEqual(["TBA"]);
  });

  it("never shows a day the release precision does not cover", () => {
    expect(gameFacts(game({ releaseDate: "2027-12-31", releasePrecision: "year" }))).toEqual(["2027"]);
    expect(gameFacts(game({ releaseDate: "2020-09-17", releasePrecision: "day" }))).toEqual(["17 Sept 2020"]);
    expect(gameFacts(game({ releaseDate: "2015-05-19", releasePrecision: null }))).toEqual(["2015"]);
  });

  it("puts the main platforms first under short names", () => {
    const platforms = ["Linux", "Nintendo Switch", "PC (Microsoft Windows)"];

    expect(gameFacts(game({ platforms }))).toEqual(["TBA", "PC, Switch, Linux"]);
  });
});

describe("averageHearts", () => {
  it("turns a ten point average into hearts", () => {
    expect(averageHearts(7.2)).toBe("3.6");
  });
});

describe("description", () => {
  it("cuts a long summary at a word", () => {
    const text = description("word ".repeat(60));

    expect(text.length).toBeLessThanOrEqual(161);
    expect(text.endsWith("word…")).toBe(true);
  });
});

describe("gameMetadata", () => {
  it("shares the artwork as the preview image", () => {
    const metadata = gameMetadata(game({ artworkUrl: "https://images.example/art.jpg" }));

    expect(metadata.openGraph).toMatchObject({ images: ["https://images.example/art.jpg"] });
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });

  it("shares the site image for a game without art", () => {
    expect(gameMetadata(game({})).openGraph).toMatchObject({ images: [{ url: "/opengraph-image" }] });
  });
});
