import { dueActions, padActions, type PadAction } from "@/lib/gamepad";

const buttons = (...pressed: number[]) => Array.from({ length: 17 }, (_, index) => ({ pressed: pressed.includes(index) }));

describe("padActions", () => {
  it("maps face, shoulder and d-pad buttons", () => {
    expect(padActions({ buttons: buttons(0, 1, 5, 14), axes: [0, 0] })).toEqual(["open", "back", "nextLane", "previous"]);
  });

  it("maps the left stick past its dead zone", () => {
    expect(padActions({ buttons: buttons(), axes: [0.8, -0.9] })).toEqual(["next", "previousLane"]);
    expect(padActions({ buttons: buttons(), axes: [0.3, 0.3] })).toEqual([]);
  });
});

describe("dueActions", () => {
  it("repeats a held direction after a delay", () => {
    const held = new Map<PadAction, number>();

    expect(dueActions(held, ["next"], 0)).toEqual(["next"]);
    expect(dueActions(held, ["next"], 200)).toEqual([]);
    expect(dueActions(held, ["next"], 340)).toEqual(["next"]);
    expect(dueActions(held, ["next"], 470)).toEqual(["next"]);
  });

  it("fires open once per press", () => {
    const held = new Map<PadAction, number>();

    expect(dueActions(held, ["open"], 0)).toEqual(["open"]);
    expect(dueActions(held, ["open"], 1000)).toEqual([]);
    expect(dueActions(held, [], 1010)).toEqual([]);
    expect(dueActions(held, ["open"], 1020)).toEqual(["open"]);
  });
});
