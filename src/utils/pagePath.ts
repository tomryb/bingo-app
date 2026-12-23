import { MAX_ROOM_NAME_LENGTH } from "../shared/limits";
import { isReservedRoomName, SUMMARY_PATH_SEGMENT } from "../shared/roomNames";
import { isOccasionId } from "../shared/textPools";
import type { OccasionId } from "../types/occasion";

export interface PagePath {
  roomId: string;
  /** Occasion named in the address, if any; the room's own settings win. */
  occasion: OccasionId | null;
}

// Game: /<occasion>/<room>, summary: /<occasion>/<room>/podsumowanie, lobby: /.
export function buildPagePath(
  occasion: OccasionId,
  roomId: string | undefined,
  summary: boolean,
): string {
  if (roomId === undefined) return "/";
  return `/${occasion}/${encodeURIComponent(roomId)}${summary ? `/${SUMMARY_PATH_SEGMENT}` : ""}`;
}

function decodeRoom(segment: string): string | null {
  try {
    const roomId = decodeURIComponent(segment);
    if (
      roomId.trim() &&
      roomId.length <= MAX_ROOM_NAME_LENGTH &&
      !isReservedRoomName(roomId)
    )
      return roomId;
    console.warn("Invalid room name in URL");
  } catch (error) {
    console.warn("Could not decode room name from URL", error);
  }
  return null;
}

// Also understands older links without the occasion: /<room>[/podsumowanie].
// Rooms cannot be named "podsumowanie", so /<occasion>/podsumowanie is always
// the summary of a room that is named like the occasion.
export function parsePagePath(pathname: string): PagePath | null {
  const segments = pathname.split("/").slice(1);
  if (segments.at(-1) === "") segments.pop();
  if (segments.some((segment) => segment === "")) return null;
  const [first, second, third] = segments;
  const legacySummary =
    segments.length === 2 && second === SUMMARY_PATH_SEGMENT;
  const withOccasion =
    isOccasionId(first) &&
    second !== undefined &&
    !legacySummary &&
    (third === undefined ||
      (third === SUMMARY_PATH_SEGMENT && segments.length === 3));
  if (withOccasion) {
    const roomId = decodeRoom(second);
    return roomId === null ? null : { roomId, occasion: first };
  }
  if (segments.length === 1 || legacySummary) {
    const roomId = decodeRoom(first);
    return roomId === null ? null : { roomId, occasion: null };
  }
  return null;
}
