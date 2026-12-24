import { draftAfterSave, editDraft, logFormData, parseDraft, readForm, valuesFrom, type SavedLog } from "./draft";

const log: SavedLog = {
  status: "played",
  rating: 7,
  review: "Lovely levels.",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-02T00:00:00Z",
};
const older = "2026-01-01T12:00:00Z";
const typed = { status: "played" as const, rating: 7, review: "Lovely levels. Weak bosses." };

describe("valuesFrom", () => {
  it("starts empty without a saved log", () => {
    expect(valuesFrom(null)).toEqual({ status: null, rating: 0, review: "" });
  });
});

describe("logFormData", () => {
  it("sends no rating for a backlog game", () => {
    const data = logFormData({ status: "backlog", rating: 8, review: "soon" });

    expect(data.get("rating")).toBe("");
    expect(data.get("review")).toBe("soon");
  });
});

describe("parseDraft", () => {
  it("accepts a stored draft", () => {
    const draft = { ...typed, base: older };

    expect(parseDraft(JSON.stringify(draft))).toEqual(draft);
  });

  it.each([null, "not json", "{}", '{"status":"played","rating":11,"review":"","base":null}'])(
    "rejects %s",
    (text) => {
      expect(parseDraft(text)).toBeNull();
    },
  );
});

describe("readForm", () => {
  it("shows the saved log when there is no draft", () => {
    expect(readForm(null, log)).toMatchObject({ values: { rating: 7 }, dirty: false, stale: false });
  });

  it("keeps the draft and flags a change made elsewhere", () => {
    const form = readForm({ ...typed, base: older }, log);

    expect(form).toMatchObject({ values: { review: typed.review }, dirty: true, stale: true });
  });

  it("drops a draft that the server already holds", () => {
    const form = readForm({ status: "played", rating: 7, review: "Lovely levels. ", base: older }, log);

    expect(form).toMatchObject({ draft: null, dirty: false, values: { review: "Lovely levels." } });
  });
});

describe("editDraft", () => {
  it("keeps the base of the first edit", () => {
    const first = editDraft({ ...typed, base: older }, log, { review: "More" });

    expect(first).toMatchObject({ review: "More", base: older });
  });

  it("forgets a draft that returns to the saved values", () => {
    expect(editDraft({ ...typed, base: older }, log, { review: log.review })).toBeNull();
  });
});

describe("draftAfterSave", () => {
  it("clears the draft that was saved", () => {
    expect(draftAfterSave({ ...typed, base: older }, typed, log.updatedAt)).toBeNull();
  });

  it("keeps text typed while the save was running", () => {
    const next = draftAfterSave({ ...typed, review: "Typed later", base: older }, typed, log.updatedAt);

    expect(next).toMatchObject({ review: "Typed later", base: log.updatedAt });
  });
});
