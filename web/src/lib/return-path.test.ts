import { authHref, gamePath, returnPath } from "@/lib/return-path";

describe("returnPath", () => {
  it.each(["/games/hades", gamePath("a b/c?d")])("accepts the game page %s", (path) => {
    expect(returnPath(path)).toBe(path);
  });

  it.each([
    "//evil.example",
    "https://evil.example/games/hades",
    "/games/..",
    "/games/hades/../../settings",
    "/games/hades?next=//evil.example",
    "/games/%",
    "/settings",
    null,
  ])("rejects %s", (path) => {
    expect(returnPath(path)).toBeNull();
  });
});

describe("authHref", () => {
  it("carries a safe return path", () => {
    expect(authHref("/login", "/games/hades")).toBe("/login?next=%2Fgames%2Fhades");
  });

  it("drops an unsafe one", () => {
    expect(authHref("/signup", "//evil.example")).toBe("/signup");
  });
});
