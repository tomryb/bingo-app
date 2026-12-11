import type { OccasionId } from "../../types/occasion.js";
import christmas from "./christmas.js";
import easter from "./easter.js";
import newYear from "./new-year.js";
import summer from "./summer.js";
import wedding from "./wedding.js";

export const PRESET_TEXTS: Record<OccasionId, readonly string[]> = {
  christmas,
  easter,
  summer,
  wedding,
  "new-year": newYear,
};
