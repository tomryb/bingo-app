import type { RoomSettings, RoomSettingsInfo } from "./occasion.js";

export type BoardSize = 3 | 4 | 5;

export interface PlayerIdentity {
  id: string;
  user: string;
}

export interface RoomPlayer extends PlayerIdentity {
  /** True while the player is within the reconnect grace period. */
  offline: boolean;
  markedTexts: string[];
}

export interface RoundSummary extends RoomSettings {
  roomId: string;
  roundId: string;
  size: BoardSize;
  winner: PlayerIdentity;
  players: (PlayerIdentity & { markedCount: number })[];
}

export interface RoomInfo {
  roomId: string;
  size: BoardSize | null;
  /** Authoritative settings of an existing room; null for a new room. */
  settings: RoomSettingsInfo | null;
}

export interface BoardAssignment extends RoomSettings {
  joinRequestId?: string;
  roomId: string;
  size: BoardSize;
  boardTexts: string[];
  textsVersion: string;
  roundId: string;
  /** Secret that lets this player resume after a connection loss. */
  sessionToken?: string;
  /** Present only when a session is resumed: the confirmed marks. */
  selected?: boolean[];
}
