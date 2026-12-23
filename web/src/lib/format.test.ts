import { formatDate, plural } from "@/lib/format";

describe("formatDate", () => {
  it.each([
    ["2026-11-07T17:10:23.110999+04:00", "7 Nov 2026"],
    ["2026-11-07T00:30:00+04:00", "7 Nov 2026"],
    ["2015-05-19", "19 May 2015"],
  ])("formats %s as %s", (isoDate, expected) => {
    expect(formatDate(isoDate)).toBe(expected);
  });
});

describe("plural", () => {
  it.each([
    [0, "0 logs"],
    [1, "1 log"],
    [2, "2 logs"],
  ])("counts %d", (count, expected) => {
    expect(plural(count, "log")).toBe(expected);
  });
});
