import type { Profile } from "@/lib/social";
import { parseView, profileHref, profileMetadata } from "./profile-info";

jest.mock("server-only", () => ({}));

describe("parseView", () => {
  it("shows the newest played games by default", () => {
    expect(parseView({})).toEqual({ tab: "played", sort: "recent", rating: null, page: 1 });
  });

  it("reads the tab, sort, rating and page from the URL", () => {
    const view = parseView({ tab: "playing", sort: ["title", "rating"], rating: "9", page: "3" });

    expect(view).toEqual({ tab: "playing", sort: "title", rating: 9, page: 3 });
  });

  it("drops unknown values", () => {
    const view = parseView({ tab: "wishlist", sort: "price", rating: "11", page: "0" });

    expect(view).toEqual({ tab: "played", sort: "recent", rating: null, page: 1 });
  });

  it("never filters or sorts the backlog by rating", () => {
    expect(parseView({ tab: "backlog", sort: "rating", rating: "8" })).toMatchObject({ sort: "recent", rating: null });
  });

  it("keeps the diary cursor", () => {
    expect(parseView({ tab: "diary", cursor: "abc" })).toEqual({ tab: "diary", cursor: "abc" });
  });
});

describe("profileHref", () => {
  it("leaves the defaults out of the URL", () => {
    expect(profileHref("bob", { tab: "played", sort: "recent", rating: null, page: 1 })).toBe("/u/bob");
  });

  it("keeps everything else", () => {
    expect(profileHref("bob", { tab: "playing", sort: "title", rating: 9, page: 2 })).toBe(
      "/u/bob?tab=playing&sort=title&rating=9&page=2",
    );
    expect(profileHref("bob", { tab: "diary", cursor: "c 1" })).toBe("/u/bob?tab=diary&cursor=c+1");
  });
});

describe("profileMetadata", () => {
  const profile = { user: { displayName: "Mara", username: "mara", bio: "" }, favourites: [] } as unknown as Profile;

  it("names the player and describes a profile without a bio", () => {
    expect(profileMetadata(profile)).toMatchObject({
      title: "Mara (@mara)",
      openGraph: { title: "Mara (@mara) on gamelog" },
      description: "The games Mara has played, is playing and wants to play.",
    });
  });
});
