import type {
  OccasionId,
  RoomSettings,
  TextSource,
} from "../types/occasion.js";

export const OCCASION_IDS: readonly OccasionId[] = [
  "christmas",
  "easter",
  "summer",
  "wedding",
  "new-year",
];

export const TEXT_SOURCES: readonly TextSource[] = [
  "preset",
  "custom",
  // TODO(marta): Remove this temporary source after the one-off game.
  "marta",
];

export const DEFAULT_SETTINGS: RoomSettings = {
  occasion: "christmas",
  source: "preset",
};
