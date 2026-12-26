import { returnPath } from "@/lib/return-path";
import { BROWSE, parseBrowse } from "./browse";

describe("parseBrowse", () => {
  it.each([
    ["new", "new"],
    ["announced", "announced"],
    ["popular", "popular"],
    ["toString", "popular"],
    [undefined, "popular"],
  ])("reads %s as %s", (value, tab) => {
    expect(parseBrowse(value)).toBe(tab);
  });

  it("builds tab links that login can return to", () => {
    for (const { href } of Object.values(BROWSE)) expect(returnPath(href)).toBe(href);
  });
});
