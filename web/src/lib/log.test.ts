import { formatHearts, heartFills, isLogStatus, recentScores } from "@/lib/log";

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

describe("isLogStatus", () => {
  it("accepts only known statuses", () => {
    expect(isLogStatus("playing")).toBe(true);
    expect(isLogStatus("dropped")).toBe(false);
    expect(isLogStatus(undefined)).toBe(false);
  });
});

describe("recentScores", () => {
  it("keeps the first rated logs up to the limit", () => {
    const logs = [{ rating: 3 }, { rating: null }, { rating: 9 }, { rating: 1 }, { rating: 5 }, { rating: 7 }];

    expect(recentScores(logs)).toEqual([{ rating: 3 }, { rating: 9 }, { rating: 1 }, { rating: 5 }]);
  });
});
