import { dayHeading, formatDate, formatRelease, initials, plural, relativeDay, tidyBreaks } from "@/lib/format";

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

const now = new Date("2026-12-24T12:00:00Z");

describe("relativeDay", () => {
  it.each([
    ["2026-12-24T00:10:00Z", "today"],
    ["2026-12-23T23:50:00Z", "yesterday"],
    ["2026-12-20T12:00:00Z", "4 days ago"],
    ["2026-11-07T12:00:00Z", "on 7 Nov 2026"],
    ["2026-12-25T12:00:00Z", "today"],
  ])("says when %s was", (isoDate, expected) => {
    expect(relativeDay(isoDate, now)).toBe(expected);
  });
});

describe("dayHeading", () => {
  it.each([
    ["2026-12-24T11:00:00Z", "Today"],
    ["2026-12-23T11:00:00Z", "Yesterday"],
    ["2026-12-21T11:00:00Z", "Monday"],
    ["2026-11-07T11:00:00Z", "7 Nov 2026"],
  ])("groups %s", (isoDate, expected) => {
    expect(dayHeading(isoDate, now)).toBe(expected);
  });
});

describe("initials", () => {
  it.each([
    ["Mara", "M"],
    ["Demo Player", "DP"],
    ["qa_bex27i", "QB"],
    ["Inés del Mar", "ID"],
    ["  ", ""],
    ["Sam (save scummer)", "SS"],
    ["<b>bold</b> & \"quotes\"", "BQ"],
    ["Z\u0338\u0322algo", "Z"],
    ["✦ ✧ ✦", "✦"],
    ["👨‍👩‍👧‍👦🔥", "👨‍👩‍👧‍👦"],
  ])("shortens %j", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe("tidyBreaks", () => {
  it.each([
    ["one\n\ntwo", "one\n\ntwo"],
    ["one\n\n\n\n\ntwo", "one\n\ntwo"],
    ["one\r\n \r\n\r\n\ttwo", "one\n\ntwo"],
    ["\n\nindented\n", "indented"],
  ])("limits the blank lines in %j", (text, expected) => {
    expect(tidyBreaks(text)).toBe(expected);
  });
});

describe("formatRelease", () => {
  it.each([
    ["2027-02-23", "day", "23 Feb 2027"],
    ["2027-02-28", "month", "Feb 2027"],
    ["2027-06-30", "quarter", "Q2 2027"],
    ["2027-12-31", "quarter", "Q4 2027"],
    ["2027-12-31", "year", "2027"],
    [null, null, "TBA"],
    ["2015-05-19", null, "2015"],
  ] as const)("shows %s with precision %s as %s", (date, precision, label) => {
    expect(formatRelease(date, precision)).toBe(label);
  });
});
