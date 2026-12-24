import type { Profile } from "@/lib/social";
import { diaryHref, parseView, profileMetadata } from "./profile-info";

jest.mock("server-only", () => ({}));

describe("parseView", () => {
  it("shows the shelf by default, with the sort from the URL", () => {
    expect(parseView({})).toEqual({ view: "shelf", sort: "recent" });
    expect(parseView({ sort: ["title", "rating"] })).toEqual({ view: "shelf", sort: "title" });
  });

  it("shows the diary for the diary view and for old filter links", () => {
    expect(parseView({ view: "diary" })).toEqual({ view: "diary", status: undefined, cursor: undefined });
    expect(parseView({ status: "backlog" })).toMatchObject({ view: "diary", status: "backlog" });
    expect(parseView({ cursor: "abc" })).toMatchObject({ view: "diary", cursor: "abc" });
  });

  it("drops an unknown status", () => {
    expect(parseView({ view: "diary", status: "dropped" })).toMatchObject({ status: undefined });
  });
});

describe("diaryHref", () => {
  it("keeps the filter and the cursor", () => {
    expect(diaryHref("bob", "played", "c 1")).toBe("/u/bob?view=diary&status=played&cursor=c+1#diary");
    expect(diaryHref("bob")).toBe("/u/bob?view=diary#diary");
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
