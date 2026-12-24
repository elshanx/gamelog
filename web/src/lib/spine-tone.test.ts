import { SPINE_TONES, spineTone } from "@/lib/spine-tone";

describe("spineTone", () => {
  it("gives a game the same tone every time", () => {
    expect(spineTone("Hades")).toBe(spineTone("Hades"));
  });

  it("uses every tone across a shelf", () => {
    const names = ["Hades", "Celeste", "Doom", "Pong", "Tetris", "Portal", "Control", "Inside"];

    expect(new Set(names.map(spineTone)).size).toBe(SPINE_TONES.length);
  });
});
