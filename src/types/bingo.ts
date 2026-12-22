export type BoardSize = 3 | 4 | 5;
export type TextSource = "custom" | "marta";

export interface PlayerIdentity {
  id: string;
  user: string;
  offline?: boolean;
  markedTexts?: string[];
}

export interface RoundSummary {
  roomId: string;
  roundId: string;
  size: BoardSize;
  winner: PlayerIdentity;
  players: (PlayerIdentity & { markedCount: number })[];
}

export interface RoomInfo {
  roomId: string;
  size: BoardSize | null;
  source?: TextSource;
}

export interface BoardAssignment {
  joinRequestId?: string;
  roomId: string;
  size: BoardSize;
  boardTexts: string[];
  textsVersion: string;
  roundId: string;
  source: TextSource;
  sessionToken?: string;
  selected?: boolean[];
}
