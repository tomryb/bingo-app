import { randomBytes } from "node:crypto";
import { poolVersion, resolvePool } from "../src/shared/textPools";
import type { BoardSize, RoundSummary } from "../src/types/bingo";
import type { RoomSettings } from "../src/types/occasion";

export interface RoomState {
  settings: RoomSettings;
  pool: readonly string[];
  textsVersion: string;
  size: BoardSize;
  marked: Record<string, boolean[]>;
  usernames: Record<string, string>;
  boards: Record<string, string[]>;
  /** Secret resume tokens by socket ID; never broadcast to the room. */
  tokens: Record<string, string>;
  /** Pending grace-period timers of players who lost the connection. */
  offline: Map<string, ReturnType<typeof setTimeout>[]>;
  roundId: string;
  summary: RoundSummary | null;
  ready: Set<string>;
}

export function createRoomState(
  settings: RoomSettings,
  size: BoardSize,
  roundId: string,
): RoomState {
  return {
    settings,
    pool: resolvePool(settings),
    textsVersion: poolVersion(settings),
    size,
    marked: {},
    usernames: {},
    boards: {},
    tokens: {},
    offline: new Map(),
    roundId,
    summary: null,
    ready: new Set(),
  };
}

export function createSessionToken(): string {
  return randomBytes(24).toString("base64url");
}

function renameKey<T>(record: Record<string, T>, oldId: string, newId: string) {
  const entries = Object.entries(record).map(
    ([id, value]) => [id === oldId ? newId : id, value] as const,
  );
  for (const id of Object.keys(record)) delete record[id];
  Object.assign(record, Object.fromEntries(entries));
}

// A resumed player gets a new socket ID; move all per-player state to it,
// keeping the membership order used by the summary.
export function rekeyPlayer(room: RoomState, oldId: string, newId: string) {
  renameKey(room.marked, oldId, newId);
  renameKey(room.usernames, oldId, newId);
  renameKey(room.boards, oldId, newId);
  renameKey(room.tokens, oldId, newId);
  if (room.ready.delete(oldId)) room.ready.add(newId);
  const summary = room.summary;
  if (summary) {
    if (summary.winner.id === oldId) summary.winner.id = newId;
    for (const player of summary.players) {
      if (player.id === oldId) player.id = newId;
    }
  }
}
