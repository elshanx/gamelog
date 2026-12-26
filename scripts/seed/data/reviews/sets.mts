import type { ReviewSet } from "../types.mts";
import { assorted } from "./assorted.mts";
import { eldenRing } from "./elden-ring.mts";
import { baldursGate, celeste, hades, witcher } from "./favourites.mts";
import { gtaSix, outerWilds } from "./gta-outer-wilds.mts";
import { hollowKnight } from "./hollow-knight.mts";
import { cyberpunk, stardewValley } from "./stardew-cyberpunk.mts";

export const reviewSets: ReviewSet[] = [
  eldenRing,
  hollowKnight,
  stardewValley,
  cyberpunk,
  gtaSix,
  outerWilds,
  celeste,
  witcher,
  baldursGate,
  hades,
  ...assorted,
];
