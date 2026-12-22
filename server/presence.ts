import type { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../src/types/socket";
import type { RoomState } from "./roomState";

export const DEFAULT_RESUME_GRACE_MS = 12 * 60 * 60 * 1000;
export const MAX_RESUME_GRACE_MS = 24 * 60 * 60 * 1000;

const RECOVERABLE_REASONS = new Set([
  "transport close",
  "transport error",
  "ping timeout",
]);

export function isRecoverableDisconnect(reason: string) {
  return RECOVERABLE_REASONS.has(reason);
}

export function createPresence(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  graceMs: number,
  expire: (roomId: string, socketId: string) => void,
) {
  function cancel(room: RoomState, socketId: string) {
    for (const timer of room.offline.get(socketId) ?? []) clearTimeout(timer);
    room.offline.delete(socketId);
  }

  function markOffline(roomId: string, room: RoomState, socketId: string) {
    cancel(room, socketId);
    const timer = setTimeout(() => expire(roomId, socketId), graceMs);
    room.offline.set(socketId, [timer]);
    io.to(roomId).emit("player-offline", {
      roomId,
      id: socketId,
      user: room.usernames[socketId],
    });
  }

  return { cancel, markOffline };
}
