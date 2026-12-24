import { MAX_QUERY_LENGTH } from "@/lib/validation";
import { parseQuery } from "./query";

describe("parseQuery", () => {
  it("treats a missing or whitespace query as blank", () => {
    expect(parseQuery(undefined)).toEqual({ kind: "blank" });
    expect(parseQuery(" \n\t ")).toEqual({ kind: "blank" });
  });

  it("collapses whitespace", () => {
    expect(parseQuery("  outer \n  wilds ")).toEqual({ kind: "ok", text: "outer wilds" });
  });

  it("counts code points, not UTF-16 units, against the limit", () => {
    expect(parseQuery("🎮".repeat(MAX_QUERY_LENGTH))).toMatchObject({ kind: "ok" });
    expect(parseQuery("🎮".repeat(MAX_QUERY_LENGTH + 1))).toEqual({ kind: "too-long" });
  });
});
