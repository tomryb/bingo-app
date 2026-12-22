import customTexts, { forMarta } from "../data/texts.js";
import type { BoardSize } from "../types/bingo.js";
import { computeTextsVersion } from "./textsVersion.js";

export const TEXT_SOURCES = ["custom", "marta"] as const;
// TODO: Remove the temporary "marta" source after the one-off game.
export type TextSource = (typeof TEXT_SOURCES)[number];

export function isTextSource(value: unknown): value is TextSource {
  return TEXT_SOURCES.includes(value as TextSource);
}

export function resolvePool(source: TextSource): readonly string[] {
  // TODO: Delete this branch with the temporary Marta source.
  return source === "marta" ? forMarta : customTexts;
}

export function poolVersion(source: TextSource): string {
  return computeTextsVersion([source, ...resolvePool(source)]);
}

export function availableSizes(source: TextSource): BoardSize[] {
  const uniqueCount = new Set(resolvePool(source)).size;
  return ([3, 4, 5] as const).filter((size) => uniqueCount >= size * size);
}
