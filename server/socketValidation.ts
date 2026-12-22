import {
  MAX_PLAYER_NAME_LENGTH,
  MAX_ROOM_NAME_LENGTH,
  MAX_SESSION_TOKEN_LENGTH,
} from "../src/shared/limits";
import { normalizeRoomId } from "../src/shared/roomId";
import { isOccasionId, isTextSource } from "../src/shared/textPools";
import type { BoardSize } from "../src/types/bingo";

type Validation =
  | { valid: true; payload?: Record<string, unknown> }
  | { valid: false; reason: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function joinRequestCorrelation(event: string, request: unknown) {
  return event === "join-room" &&
    isRecord(request) &&
    typeof request.joinRequestId === "string"
    ? { joinRequestId: request.joinRequestId }
    : {};
}

function normalizedString(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 && normalized.length <= maxLength
    ? normalized
    : null;
}

export function validateSocketRequest(
  event: string,
  args: unknown[],
  roomSize: (roomId: string) => BoardSize | undefined,
): Validation {
  const invalid: Validation = { valid: false, reason: "invalid-payload" };
  if (event === "unwatch-room") {
    return args.length === 0 ? { valid: true } : invalid;
  }
  if (
    event !== "watch-room" &&
    event !== "join-room" &&
    event !== "resume-session" &&
    event !== "leave-room" &&
    event !== "mark" &&
    event !== "set-mark" &&
    event !== "round-restart"
  ) {
    return { valid: false, reason: "unknown-event" };
  }
  const [request, reply] = args;
  if (!isRecord(request)) return invalid;
  if (typeof request.roomId !== "string") return invalid;
  const roomId = normalizeRoomId(request.roomId);
  if (!roomId || roomId.length > MAX_ROOM_NAME_LENGTH) return invalid;
  const needsReply =
    event === "watch-room" ||
    event === "set-mark" ||
    event === "resume-session";
  if (needsReply && typeof reply !== "function") {
    return { valid: false, reason: "missing-ack" };
  }
  if (args.length !== (needsReply ? 2 : 1)) return invalid;
  if (event === "watch-room") {
    return { valid: true, payload: { roomId } };
  }
  if (event === "leave-room") {
    // The optional token lets a player who left while offline free the seat.
    if (request.token === undefined)
      return { valid: true, payload: { roomId } };
    const token = normalizedString(request.token, MAX_SESSION_TOKEN_LENGTH);
    return token ? { valid: true, payload: { roomId, token } } : invalid;
  }
  if (event === "resume-session") {
    const token = normalizedString(request.token, MAX_SESSION_TOKEN_LENGTH);
    return token ? { valid: true, payload: { roomId, token } } : invalid;
  }
  if (event === "join-room") {
    const user = normalizedString(request.user, MAX_PLAYER_NAME_LENGTH);
    const { size, occasion, source, textsVersion, joinRequestId } = request;
    // Missing settings come from older clients and get a dedicated rejection;
    // present but unknown values are malformed.
    if (
      !user ||
      (size !== 3 && size !== 4 && size !== 5) ||
      (occasion !== undefined && !isOccasionId(occasion)) ||
      (source !== undefined && !isTextSource(source)) ||
      (occasion === undefined) !== (source === undefined) ||
      (textsVersion !== undefined && typeof textsVersion !== "string") ||
      (joinRequestId !== undefined && typeof joinRequestId !== "string")
    ) {
      return invalid;
    }
    return {
      valid: true,
      payload: {
        roomId,
        user,
        size,
        occasion,
        source,
        textsVersion,
        joinRequestId,
      },
    };
  }
  const roundId = normalizedString(request.roundId, 80);
  if (!roundId) return invalid;
  if (event === "round-restart") {
    return { valid: true, payload: { roomId, roundId } };
  }
  const { index } = request;
  const size = roomSize(roomId) ?? 5;
  if (
    typeof index !== "number" ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= size * size
  ) {
    return { valid: false, reason: "invalid-index" };
  }
  if (event === "set-mark") {
    if (typeof request.marked !== "boolean") return invalid;
    return {
      valid: true,
      payload: { roomId, roundId, index, marked: request.marked },
    };
  }
  return { valid: true, payload: { roomId, roundId, index } };
}

export function rejectedEventLabel(event: string) {
  switch (event) {
    case "watch-room":
    case "unwatch-room":
    case "join-room":
    case "resume-session":
    case "leave-room":
    case "mark":
    case "set-mark":
    case "round-restart":
      return event;
    default:
      return "unknown-event";
  }
}
