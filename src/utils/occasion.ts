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
  if (source === "custom") return UI.sourceCustom;
  // TODO(marta): Remove this temporary source label branch.
  if (source === "marta") return UI.sourceMarta;
  return UI.sourcePreset;
}
