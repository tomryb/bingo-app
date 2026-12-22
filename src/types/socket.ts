import type {
  BoardAssignment,
  BoardSize,
  PlayerIdentity,
  RoomInfo,
  RoundSummary,
  TextSource,
} from "./bingo.js";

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

export type ResumeResult =
  | {
      ok: true;
      board: BoardAssignment;
      summary: RoundSummary | null;
      readiness: RoundReadiness | null;
    }
  | { ok: false; reason: "unknown-session" };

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
  }) => void;
  "room-state": (state: {
    roomId: string;
    size: BoardSize;
    players: PlayerIdentity[];
    textsVersion: string;
    source: TextSource;
  }) => void;
  "round-ended": (summary: RoundSummary) => void;
  "round-ready": (state: RoundReadiness) => void;
  "user-joined": (player: PlayerIdentity & { roomId: string }) => void;
  "user-left": (player: PlayerIdentity & { roomId: string }) => void;
  mark: (notification: MarkNotification) => void;
  "player-offline": (player: PlayerIdentity & { roomId: string }) => void;
  "player-resumed": (
    player: PlayerIdentity & { roomId: string; previousId: string },
  ) => void;
  "session-replaced": (notice: { roomId: string }) => void;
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
    textsVersion: string;
    source?: TextSource;
  }) => void;
  "leave-room": (request: { roomId: string; token?: string }) => void;
  "resume-session": (
    request: { roomId: string; token: string },
    reply: (result: ResumeResult) => void,
  ) => void;
  mark: (request: { roomId: string; index: number; roundId: string }) => void;
  "set-mark": (
    request: SetMarkRequest,
    reply: (result: MarkResult) => void,
  ) => void;
  "round-restart": (request: { roomId: string; roundId: string }) => void;
}
