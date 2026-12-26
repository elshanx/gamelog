import { assertQuickChange, mergeQuickLog, toQuickLog } from "@/lib/quick-log";
import type { Log } from "@/lib/social";

const log = { status: "playing", rating: 7, review: "Long\nand good" } as Log;

describe("mergeQuickLog", () => {
  it("changes the status and keeps the hearts and review", () => {
    expect(mergeQuickLog(log, { status: "played" })).toEqual({ status: "played", rating: 7, review: "Long\nand good" });
  });

  it("changes the hearts and keeps the status and review", () => {
    expect(mergeQuickLog(log, { rating: 10 })).toEqual({ status: "playing", rating: 10, review: "Long\nand good" });
  });

  it("marks a game as played when hearts come first", () => {
    expect(mergeQuickLog(null, { rating: 8 })).toEqual({ status: "played", rating: 8, review: "" });
  });
});

describe("toQuickLog", () => {
  it("reports whether a review exists without sending its text", () => {
    expect(toQuickLog(log)).toEqual({ status: "playing", rating: 7, hasReview: true });
    expect(toQuickLog(null)).toBeNull();
  });
});

describe("assertQuickChange", () => {
  it("keeps a valid change", () => {
    expect(assertQuickChange({ status: "backlog" })).toEqual({ status: "backlog", rating: undefined });
  });

  it.each([{ status: "done" }, { rating: 0 }, { rating: 11 }, { rating: 2.5 }, { rating: "4" }])("rejects %j", (change) => {
    expect(() => assertQuickChange(change)).toThrow("Invalid quick log change");
  });
});
