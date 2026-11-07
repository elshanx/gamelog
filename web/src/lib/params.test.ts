import { firstParam, withQuery } from "@/lib/params";

describe("firstParam", () => {
  it("returns the first value of an array and passes strings through", () => {
    expect(firstParam(["a", "b"])).toBe("a");
    expect(firstParam("a")).toBe("a");
    expect(firstParam(undefined)).toBeUndefined();
  });
});

describe("withQuery", () => {
  it("returns the bare path when no params have values", () => {
    expect(withQuery("/feed", { cursor: undefined, status: null, empty: "" })).toBe("/feed");
  });

  it("encodes values and skips empty ones", () => {
    expect(
      withQuery("/u/bob", { status: "played", cursor: "a b&c=d/é", skipped: undefined }),
    ).toBe("/u/bob?status=played&cursor=a+b%26c%3Dd%2F%C3%A9");
  });
});
