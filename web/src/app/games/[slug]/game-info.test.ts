import type { Game } from "@/lib/games";
import type { Log } from "@/lib/social";
import { averageHearts, barcodeBars, boxQuotes, description, gameFacts, gameMetadata } from "./game-info";

function game(changes: Partial<Game>): Game {
  return {
    name: "Hades",
    developer: "",
    releaseDate: null,
    genres: [],
    platforms: [],
    summary: "",
    artworkUrl: "",
    coverUrl: "",
    ...changes,
  } as Game;
}

function log(userId: number, review: string): Log {
  return { review, user: { id: userId } } as Log;
}

describe("gameFacts", () => {
  it("omits missing facts", () => {
    expect(gameFacts(game({ releaseDate: "2020-09-17" }))).toEqual(["2020"]);
  });

  it("puts the main platforms first under short names", () => {
    const platforms = ["Linux", "Nintendo Switch", "PC (Microsoft Windows)"];

    expect(gameFacts(game({ platforms }))).toEqual(["PC, Switch, Linux"]);
  });
});

describe("averageHearts", () => {
  it("turns a ten point average into hearts", () => {
    expect(averageHearts(7.2)).toBe("3.6");
  });
});

describe("boxQuotes", () => {
  it("quotes other players who wrote something", () => {
    const logs = [log(1, "mine"), log(2, ""), log(3, "great")];

    expect(boxQuotes(logs, 1)).toEqual([logs[2]]);
  });
});

describe("barcodeBars", () => {
  it("draws the same bars for the same game without overlap", () => {
    const bars = barcodeBars("hades");

    expect(barcodeBars("hades")).toEqual(bars);
    expect(bars.every(({ x, width }, index) => !bars[index + 1] || x + width < bars[index + 1].x)).toBe(true);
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

  it("has no image for a game without art", () => {
    expect(gameMetadata(game({})).openGraph).toMatchObject({ images: [] });
  });
});
