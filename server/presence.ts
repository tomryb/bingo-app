import type { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../src/types/socket";
import type { RoomState } from "./roomState";

export const DEFAULT_RESUME_GRACE_MS = 12 * 60 * 60 * 1000;
export const MAX_RESUME_GRACE_MS = 24 * 60 * 60 * 1000;

// Disconnect reasons that may be a temporary network loss. Explicit
// client disconnects are intentional and never get a grace period.
const RECOVERABLE_REASONS = new Set([
  "transport close",
  "transport error",
  "ping timeout",
]);

export function isRecoverableDisconnect(reason: string) {
  return RECOVERABLE_REASONS.has(reason);
}

interface PresenceOptions {
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  graceMs: number;
  /** Called when the grace period ends without a resume. */
  expire: (roomId: string, socketId: string) => void;
}

export function createPresence({ io, graceMs, expire }: PresenceOptions) {
  const warningDelays = [
    Math.round(graceMs / 3),
    Math.round((graceMs * 2) / 3),
  ];

  function markOffline(roomId: string, room: RoomState, socketId: string) {
    cancel(room, socketId);
    const user = room.usernames[socketId];
    const timers = warningDelays.map((delay) =>
      setTimeout(() => {
        io.to(roomId).emit("player-offline-warning", {
          roomId,
          id: socketId,
          user,
          remainingSeconds: Math.max(0, Math.round((graceMs - delay) / 1000)),
        });
      }, delay),
    );
    timers.push(setTimeout(() => expire(roomId, socketId), graceMs));
    room.offline.set(socketId, timers);
    io.to(roomId).emit("player-offline", {
      roomId,
      id: socketId,
      user,
      graceSeconds: Math.round(graceMs / 1000),
    });
  }

  function cancel(room: RoomState, socketId: string) {
    for (const timer of room.offline.get(socketId) ?? []) clearTimeout(timer);
    room.offline.delete(socketId);
  }

  return { markOffline, cancel };
}
