import { ratingAt } from "./pointer";

const box = { left: 100, top: 50, width: 200, height: 100 };

describe("ratingAt", () => {
  it.each([
    [90, 1],
    [101, 1],
    [200, 5],
    [201, 6],
    [400, 10],
  ])("reads x %i as %i half hearts", (x, rating) => {
    expect(ratingAt(x, box)).toBe(rating);
  });
});
