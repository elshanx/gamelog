import { pileTilt, SPINE_TONES, spineSize, spineTone } from "@/lib/spine-tone";

describe("spineTone", () => {
  it("gives a game the same tone every time", () => {
    expect(spineTone("Hades")).toBe(spineTone("Hades"));
  });

  it("uses every tone across a shelf", () => {
    const names = ["Hades", "Celeste", "Doom", "Pong", "Tetris", "Portal", "Control", "Inside"];

    expect(new Set(names.map(spineTone)).size).toBe(SPINE_TONES.length);
  });
});

describe("spine and pile sizes", () => {
  const names = ["Hades", "Celeste", "Doom", "Pong", "Tetris", "Portal", "Control", "Inside"];

  it("keeps every spine wide enough to press", () => {
    for (const name of names) expect(parseFloat(spineSize(name)["--case-d"])).toBeGreaterThanOrEqual(2.75);
  });

  it("gives a game the same place in the pile every time", () => {
    expect(pileTilt("Hades")).toEqual(pileTilt("Hades"));
  });
});
