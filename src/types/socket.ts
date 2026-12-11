import type {
  BoardAssignment,
  BoardSize,
  PlayerIdentity,
  RoomInfo,
  RoomPlayer,
  RoundSummary,
} from "./bingo.js";
import type { OccasionId, RoomSettingsInfo, TextSource } from "./occasion.js";

export interface RoundReadiness {
  roomId: string;
  roundId: string;
  ready: string[];
  members: string[];
}

export interface MarkNotification {
  roomId: string;
  roundId: string;
  user: string;
  text: string;
  marked: boolean;
}

export interface SetMarkRequest {
  roomId: string;
  roundId: string;
  index: number;
  marked: boolean;
}

export interface MarkResult {
  roomId: string;
  roundId: string;
  accepted: boolean;
  selected: boolean[];
}

export interface ResumeRequest {
  roomId: string;
  token: string;
}

export type ResumeResult =
  | {
      ok: true;
      board: BoardAssignment;
      summary: RoundSummary | null;
      readiness: RoundReadiness | null;
    }
  | { ok: false; reason: "unknown-session" };

/** A player of a room, as named in presence events. */
export type PlayerNotice = PlayerIdentity & { roomId: string };

export interface ServerToClientEvents {
  "request-rejected": (error: {
    event: string;
    reason: string;
    joinRequestId?: string;
  }) => void;
  "room-info": (info: RoomInfo) => void;
  "join-accepted": (board: BoardAssignment) => void;
  "join-rejected": (error: {
    joinRequestId?: string;
    reason: string;
    serverTextsVersion?: string;
    /** Authoritative settings when the room differs from the request. */
    roomSettings?: RoomSettingsInfo;
  }) => void;
  "room-state": (state: {
    roomId: string;
    size: BoardSize;
    players: RoomPlayer[];
    textsVersion: string;
    occasion: OccasionId;
    source: TextSource;
  }) => void;
  "round-ended": (summary: RoundSummary) => void;
  "round-ready": (state: RoundReadiness) => void;
  "user-joined": (player: PlayerNotice) => void;
  "user-left": (player: PlayerNotice) => void;
  "player-offline": (notice: PlayerNotice & { graceSeconds: number }) => void;
  "player-offline-warning": (
    notice: PlayerNotice & { remainingSeconds: number },
  ) => void;
  "player-resumed": (notice: PlayerNotice & { previousId: string }) => void;
  "session-replaced": (notice: { roomId: string }) => void;
  mark: (notification: MarkNotification) => void;
  "texts-version-mismatch": (versions: {
    client: string;
    server: string;
  }) => void;
}

export interface ClientToServerEvents {
  "watch-room": (
    request: { roomId: string },
    reply: (info: RoomInfo) => void,
  ) => void;
  "unwatch-room": () => void;
  "join-room": (request: {
    joinRequestId?: string;
    roomId: string;
    size: BoardSize;
    user: string;
    occasion: OccasionId;
    source: TextSource;
    textsVersion: string;
  }) => void;
  "resume-session": (
    request: ResumeRequest,
    reply: (result: ResumeResult) => void,
  ) => void;
  "leave-room": (request: { roomId: string; token?: string }) => void;
  mark: (request: { roomId: string; index: number; roundId: string }) => void;
  "set-mark": (
    request: SetMarkRequest,
    reply: (result: MarkResult) => void,
  ) => void;
  "round-restart": (request: { roomId: string; roundId: string }) => void;
}
