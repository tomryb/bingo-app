import type { OccasionContent, OccasionId } from "../../types/occasion.js";
import christmas from "./christmas.js";
import easter from "./easter.js";
import newYear from "./new-year.js";
import summer from "./summer.js";
import wedding from "./wedding.js";

export const OCCASIONS: Record<OccasionId, OccasionContent> = {
  christmas,
  easter,
  summer,
  wedding,
  "new-year": newYear,
};
