import { formatStars, isLogStatus, RATING_OPTIONS, starGlyphs } from "@/lib/log";

describe("formatStars", () => {
  it.each([
    [1, "0.5"],
    [2, "1"],
    [7, "3.5"],
    [10, "5"],
    [7.4, "3.7"],
  ])("formats %d as %s", (rating, expected) => {
    expect(formatStars(rating)).toBe(expected);
  });
});

describe("starGlyphs", () => {
  it.each([
    [1, "½☆☆☆☆"],
    [6, "★★★☆☆"],
    [7, "★★★½☆"],
    [10, "★★★★★"],
    [7.4, "★★★½☆"],
    [0, "☆☆☆☆☆"],
    [12, "★★★★★"],
  ])("renders %d as %s", (rating, expected) => {
    expect(starGlyphs(rating)).toBe(expected);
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
