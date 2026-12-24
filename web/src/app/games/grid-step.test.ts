import { gridStep } from "./grid-step";

describe("gridStep", () => {
  it("moves along a row and between rows", () => {
    expect(gridStep("ArrowRight", 0, 3, 8)).toBe(1);
    expect(gridStep("ArrowDown", 1, 3, 8)).toBe(4);
    expect(gridStep("ArrowUp", 4, 3, 8)).toBe(1);
    expect(gridStep("End", 1, 3, 8)).toBe(7);
    expect(gridStep("Home", 5, 3, 8)).toBe(0);
  });

  it("lands on the last game when the row below is short", () => {
    expect(gridStep("ArrowDown", 5, 3, 8)).toBe(7);
  });

  it("leaves the key to the page at an edge", () => {
    expect(gridStep("ArrowUp", 1, 3, 8)).toBeNull();
    expect(gridStep("ArrowDown", 6, 3, 8)).toBeNull();
    expect(gridStep("ArrowLeft", 0, 3, 8)).toBeNull();
    expect(gridStep("Tab", 0, 3, 8)).toBeNull();
  });
});
