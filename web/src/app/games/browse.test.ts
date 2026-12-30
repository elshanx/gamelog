import { returnPath } from "@/lib/return-path";
import { BROWSE, parseBrowse, parseCatalogPage } from "./browse";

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

describe("parseCatalogPage", () => {
  it.each([
    ["3", 3],
    ["41", 1],
    ["0", 1],
    ["two", 1],
    [undefined, 1],
  ])("reads %s as %s", (value, page) => {
    expect(parseCatalogPage(value)).toBe(page);
  });
});
