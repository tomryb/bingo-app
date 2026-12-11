import { DEFAULT_SETTINGS } from "../data/occasionIds";
import { OCCASIONS } from "../data/occasions/index";
import { UI } from "../data/uiTexts";
import type {
  OccasionContent,
  OccasionIcons,
  OccasionId,
  TextSource,
} from "../types/occasion";

export function getOccasion(id: OccasionId): OccasionContent {
  return OCCASIONS[id];
}

// Icons of the room being played; the default occasion outside a room.
export function activeIcons(
  board: { occasion: OccasionId } | null,
): OccasionIcons {
  return OCCASIONS[board?.occasion ?? DEFAULT_SETTINGS.occasion].icons;
}

export function sourceLabel(source: TextSource): string {
  return source === "custom" ? UI.sourceCustom : UI.sourcePreset;
}
