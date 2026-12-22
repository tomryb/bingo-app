import { randomBytes } from "node:crypto";
import type { BoardSize, RoundSummary, TextSource } from "../src/types/bingo";

export interface RoomState {
  size: BoardSize;
  source: TextSource;
  texts: readonly string[];
  textsVersion: string;
  marked: Record<string, boolean[]>;
  usernames: Record<string, string>;
  boards: Record<string, string[]>;
  tokens: Record<string, string>;
  offline: Map<string, ReturnType<typeof setTimeout>[]>;
  roundId: string;
  summary: RoundSummary | null;
  ready: Set<string>;
}

export function createSessionToken() {
  return randomBytes(24).toString("base64url");
}

function renameKey<T>(record: Record<string, T>, oldId: string, newId: string) {
  const entries = Object.entries(record).map(
    ([id, value]) => [id === oldId ? newId : id, value] as const,
  );
  for (const id of Object.keys(record)) delete record[id];
  Object.assign(record, Object.fromEntries(entries));
}

export function rekeyPlayer(room: RoomState, oldId: string, newId: string) {
  renameKey(room.marked, oldId, newId);
  renameKey(room.usernames, oldId, newId);
  renameKey(room.boards, oldId, newId);
  renameKey(room.tokens, oldId, newId);
  if (room.ready.delete(oldId)) room.ready.add(newId);
  if (room.summary) {
    if (room.summary.winner.id === oldId) room.summary.winner.id = newId;
    for (const player of room.summary.players) {
      if (player.id === oldId) player.id = newId;
    }
  }
}
