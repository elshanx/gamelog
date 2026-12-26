import { authHref, gamePath, returnPath, gameSlugFrom } from "@/lib/return-path";

describe("returnPath", () => {
  it.each(["/games/hades", gamePath("a b/c?d"), "/", "/activity", "/games", "/games?list=new", "/games?q=half+life%3A2", "/u/demo", "/u/gunel_ex?tab=playing&sort=rating&page=2"])("accepts %s", (path) => {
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
    "/\\evil.example",
    "/games?list=new&next=//evil.example",
    "/games?q=a#b",
    "/activity/../settings",
    "/u/demo/../../settings",
    "/u/demo?next=//evil.example",
    "/u/ab",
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

describe("gameSlugFrom", () => {
  it("decodes the slug of a game path", () => {
    expect(gameSlugFrom("/games/hollow-knight")).toBe("hollow-knight");
    expect(gameSlugFrom(null)).toBeNull();
  });

  it("ignores return paths that are not games", () => {
    expect(gameSlugFrom("/games?list=new")).toBeNull();
    expect(gameSlugFrom("/activity")).toBeNull();
  });

  it("gives up on broken percent encoding", () => {
    expect(gameSlugFrom("/games/%FF")).toBeNull();
  });
});
