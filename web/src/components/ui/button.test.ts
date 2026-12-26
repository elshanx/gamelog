import { buttonVariants } from "./button";

test("a default button keeps the 44px touch target and one-line label", () => {
  const classes = buttonVariants().split(" ");

  expect(classes).toEqual(expect.arrayContaining(["min-h-11", "whitespace-nowrap", "bg-primary"]));
});

test("a caller class replaces the variant class it conflicts with", () => {
  const classes = buttonVariants({ variant: "tile", size: "tile", className: "pointer-fine:opacity-100" }).split(" ");

  expect(classes).toContain("pointer-fine:opacity-100");
  expect(classes).not.toContain("pointer-fine:opacity-0");
});
