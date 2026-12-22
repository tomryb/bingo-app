import { OCCASION_IDS, TEXT_SOURCES } from "../data/occasionIds.js";
import { PRESET_TEXTS } from "../data/presets/index.js";
import customTexts, { forMarta } from "../data/texts.js";
import type { BoardSize } from "../types/bingo.js";
import type {
  OccasionId,
  RoomSettings,
  TextSource,
} from "../types/occasion.js";
import { getAvailableBoardSizes } from "../utils/boardSize.js";
import { computeTextsVersion } from "./textsVersion.js";

export function isOccasionId(value: unknown): value is OccasionId {
  return OCCASION_IDS.includes(value as OccasionId);
}

export function isTextSource(value: unknown): value is TextSource {
  return TEXT_SOURCES.includes(value as TextSource);
}

export function sameSettings(a: RoomSettings, b: RoomSettings): boolean {
  return a.occasion === b.occasion && a.source === b.source;
}

// "Custom" is the author's own pool from texts.ts and works with every theme.
export function resolvePool({
  occasion,
  source,
}: RoomSettings): readonly string[] {
  // TODO(marta): Remove this branch with the temporary Marta source.
  if (source === "marta") return forMarta;
  return source === "custom" ? customTexts : PRESET_TEXTS[occasion];
}

const versions = new Map<string, string>();

// The version covers the set identity (occasion and source) and its content.
export function poolVersion(settings: RoomSettings): string {
  const identity = `${settings.occasion}/${settings.source}`;
  let version = versions.get(identity);
  if (version === undefined) {
    version = computeTextsVersion([identity, ...resolvePool(settings)]);
    versions.set(identity, version);
  }
  return version;
}

export function uniquePoolSize(settings: RoomSettings): number {
  return new Set(resolvePool(settings)).size;
}

export function availableSizes(settings: RoomSettings): BoardSize[] {
  return getAvailableBoardSizes(uniquePoolSize(settings));
}
