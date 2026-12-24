import { formatHearts, heartFills, isLogStatus, isTopScore, RATING_OPTIONS, recentScores, showsAverage } from "@/lib/log";

describe("formatHearts", () => {
  it.each([
    [1, "0.5"],
    [2, "1"],
    [7, "3.5"],
    [10, "5"],
    [7.4, "3.7"],
  ])("formats %d as %s", (rating, expected) => {
    expect(formatHearts(rating)).toBe(expected);
  });
});

describe("heartFills", () => {
  it.each([
    [1, [0.5, 0, 0, 0, 0]],
    [2, [1, 0, 0, 0, 0]],
    [7, [1, 1, 1, 0.5, 0]],
    [10, [1, 1, 1, 1, 1]],
  ])("fills the hearts for %d", (rating, expected) => {
    expect(heartFills(rating)).toEqual(expected);
  });
});

describe("RATING_OPTIONS", () => {
  it("covers half-star steps from 1 to 10", () => {
    expect(RATING_OPTIONS).toHaveLength(10);
    expect(RATING_OPTIONS[0]).toEqual({ value: 1, label: "0.5" });
    expect(RATING_OPTIONS[9]).toEqual({ value: 10, label: "5" });
  });
});

describe("isLogStatus", () => {
  it("accepts only known statuses", () => {
    expect(isLogStatus("playing")).toBe(true);
    expect(isLogStatus("dropped")).toBe(false);
    expect(isLogStatus(undefined)).toBe(false);
  });
});

describe("isTopScore", () => {
  it.each([
    [8, false],
    [8.8, false],
    [8.96, true],
    [9, true],
    [10, true],
  ])("judges %d by the score it displays", (rating, expected) => {
    expect(isTopScore(rating)).toBe(expected);
  });
});

describe("recentScores", () => {
  it("keeps the first rated logs up to the limit", () => {
    const logs = [{ rating: 3 }, { rating: null }, { rating: 9 }, { rating: 1 }, { rating: 5 }, { rating: 7 }];

    expect(recentScores(logs)).toEqual([{ rating: 3 }, { rating: 9 }, { rating: 1 }, { rating: 5 }]);
  });
});

describe("showsAverage", () => {
  it.each([
    [1, 1, false],
    [0, 1, true],
    [1, 2, true],
    [4, 9, true],
    [0, 3, true],
  ])("with %d shown of %d ratings", (shown, total, expected) => {
    expect(showsAverage(shown, total)).toBe(expected);
  });
});
