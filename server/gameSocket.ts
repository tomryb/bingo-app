import { randomUUID } from "node:crypto";
import type { Server } from "socket.io";
import {
  availableSizes,
  poolVersion,
  resolvePool,
} from "../src/shared/textPools.js";
import type { RoomInfo, TextSource } from "../src/types/bingo.js";
import type {
  ClientToServerEvents,
  MarkResult,
  ResumeResult,
  ServerToClientEvents,
  SetMarkRequest,
} from "../src/types/socket.js";
import { checkBingo } from "../src/utils/checkBingo.js";
import { createBoard } from "./board.js";
import {
  createPresence,
  DEFAULT_RESUME_GRACE_MS,
  isRecoverableDisconnect,
} from "./presence.js";
import {
  createSessionToken,
  type RoomState,
  rekeyPlayer,
} from "./roomState.js";
import {
  joinRequestCorrelation,
  rejectedEventLabel,
  validateSocketRequest,
} from "./socketValidation.js";

function normalizePlayerName(name: string) {
  return name.normalize("NFKC").toLocaleLowerCase("pl-PL");
}

interface GameSocketOptions {
  resumeGraceMs?: number;
}

export function registerGameSockets(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  { resumeGraceMs = DEFAULT_RESUME_GRACE_MS }: GameSocketOptions = {},
) {
  const rooms = new Map<string, RoomState>();
  const roomWatchers = new Map<string, string>();
  const presence = createPresence(io, resumeGraceMs, (roomId, socketId) =>
    removeRoomPlayer(socketId, roomId),
  );

  function assignment(
    socketId: string,
    roomId: string,
    room: RoomState,
    joinRequestId?: string,
  ) {
    return {
      roomId,
      size: room.size,
      source: room.source,
      textsVersion: room.textsVersion,
      boardTexts: room.boards[socketId],
      roundId: room.roundId,
      sessionToken: room.tokens[socketId],
      ...(joinRequestId === undefined ? {} : { joinRequestId }),
    };
  }

  function sendBoard(
    socketId: string,
    roomId: string,
    room: RoomState,
    joinRequestId?: string,
  ) {
    io.to(socketId).emit(
      "join-accepted",
      assignment(socketId, roomId, room, joinRequestId),
    );
  }

  function updateReadiness(roomId: string, room: RoomState) {
    if (!room.summary) return;
    const members = Object.keys(room.usernames);
    const connectedMembers = members.filter((id) => !room.offline.has(id));
    if (
      connectedMembers.length > 0 &&
      connectedMembers.every((id) => room.ready.has(id))
    ) {
      const previousBoards = Object.values(room.boards);
      room.roundId = randomUUID();
      room.summary = null;
      room.ready.clear();
      for (const id of members) {
        room.marked[id] = Array<boolean>(room.size * room.size).fill(false);
        room.boards[id] = createBoard([...room.texts], room.size, [
          ...previousBoards,
          ...Object.values(room.boards),
        ]);
        sendBoard(id, roomId, room);
      }
    } else {
      io.to(roomId).emit("round-ready", {
        roomId,
        roundId: room.roundId,
        ready: [...room.ready].filter((id) => connectedMembers.includes(id)),
        members: connectedMembers,
      });
    }
  }

  function getRoomInfo(roomId: string): RoomInfo {
    const room = rooms.get(roomId);
    return {
      roomId,
      size: room?.size ?? null,
      ...(room?.source === "marta" ? { source: room.source } : {}),
    };
  }

  function broadcastRoomState(roomId: string) {
    for (const [socketId, watchedRoom] of roomWatchers) {
      if (watchedRoom === roomId)
        io.to(socketId).emit("room-info", getRoomInfo(roomId));
    }
    const room = rooms.get(roomId);
    if (!room) return;
    io.to(roomId).emit("room-state", {
      roomId,
      size: room.size,
      source: room.source,
      players: Object.entries(room.usernames).map(([id, user]) => ({
        id,
        user,
        markedTexts: room.boards[id].filter(
          (_, index) => room.marked[id][index],
        ),
        ...(room.offline.has(id) ? { offline: true } : {}),
      })),
      textsVersion: room.textsVersion,
    });
  }

  function removeRoomPlayer(socketId: string, roomId: string) {
    const room = rooms.get(roomId);
    if (!room || !(socketId in room.marked)) return;
    const user = room.usernames[socketId];
    presence.cancel(room, socketId);
    delete room.marked[socketId];
    delete room.usernames[socketId];
    delete room.boards[socketId];
    delete room.tokens[socketId];
    room.ready.delete(socketId);
    io.to(roomId).emit("user-left", { id: socketId, user, roomId });
    if (Object.keys(room.marked).length === 0) rooms.delete(roomId);
    broadcastRoomState(roomId);
    updateReadiness(roomId, room);
  }

  io.on("connection", (socket) => {
    console.log("User connected", socket.id);

    function rejectJoin(
      reason: string,
      joinRequestId?: string,
      serverTextsVersion?: string,
    ) {
      socket.emit("join-rejected", {
        reason,
        ...(joinRequestId === undefined ? {} : { joinRequestId }),
        ...(serverTextsVersion === undefined ? {} : { serverTextsVersion }),
      });
    }

    socket.use((packet, next) => {
      const [receivedEvent, ...args] = packet;
      const event =
        typeof receivedEvent === "string" ? receivedEvent : "unknown-event";
      const result = validateSocketRequest(
        event,
        args,
        (roomId) => rooms.get(roomId)?.size,
      );
      if (!result.valid) {
        console.warn(`Rejected socket event: ${rejectedEventLabel(event)}`);
        socket.emit("request-rejected", {
          event,
          reason: result.reason,
          ...joinRequestCorrelation(event, args[0]),
        });
        return;
      }
      if (result.payload) packet[1] = result.payload;
      next();
    });

    socket.on(
      "watch-room",
      ({ roomId }: { roomId: string }, reply: (info: RoomInfo) => void) => {
        roomWatchers.set(socket.id, roomId);
        reply(getRoomInfo(roomId));
      },
    );
    socket.on("unwatch-room", () => roomWatchers.delete(socket.id));

    socket.on(
      "join-room",
      ({
        roomId,
        size,
        source = "custom",
        user,
        textsVersion,
        joinRequestId,
      }: {
        roomId: string;
        size: 3 | 4 | 5;
        source?: TextSource;
        user?: string;
        textsVersion?: string;
        joinRequestId?: string;
      }) => {
        const existing = rooms.get(roomId);
        if (existing && existing.source !== source) {
          rejectJoin("source-changed", joinRequestId, existing.textsVersion);
          return;
        }
        const expectedVersion = existing?.textsVersion ?? poolVersion(source);
        if (!textsVersion || textsVersion !== expectedVersion) {
          io.to(socket.id).emit("texts-version-mismatch", {
            client: textsVersion ?? "missing",
            server: expectedVersion,
          });
          rejectJoin("texts-version-mismatch", joinRequestId, expectedVersion);
          return;
        }
        const roomSize = existing?.size ?? size;
        if (!availableSizes(source).includes(roomSize)) {
          rejectJoin("not-enough-texts", joinRequestId);
          return;
        }

        const userName = user ?? socket.id;
        const normalizedName = normalizePlayerName(userName);
        const nameTaken = Object.entries(existing?.usernames ?? {}).some(
          ([id, name]) =>
            id !== socket.id && normalizePlayerName(name) === normalizedName,
        );
        if (nameTaken) {
          rejectJoin("name-taken", joinRequestId);
          return;
        }

        socket.join(roomId);
        let room = existing;
        if (!room) {
          room = {
            size,
            source,
            texts: resolvePool(source),
            textsVersion: expectedVersion,
            marked: {},
            usernames: {},
            boards: {},
            tokens: {},
            offline: new Map(),
            roundId: randomUUID(),
            summary: null,
            ready: new Set(),
          };
          rooms.set(roomId, room);
        }
        room.marked[socket.id] = Array(room.size * room.size).fill(false);
        room.usernames[socket.id] = userName;
        room.tokens[socket.id] = createSessionToken();
        room.boards[socket.id] = createBoard(
          [...room.texts],
          room.size,
          Object.values(room.boards),
        );
        sendBoard(socket.id, roomId, room, joinRequestId);
        if (room.summary) {
          if (!room.summary.players.some((player) => player.id === socket.id)) {
            room.summary.players.push({
              id: socket.id,
              user: room.usernames[socket.id],
              markedCount: 0,
            });
          }
          io.to(roomId).emit("round-ended", room.summary);
          updateReadiness(roomId, room);
        }
        io.to(roomId).emit("user-joined", {
          id: socket.id,
          user: room.usernames[socket.id],
          roomId,
        });
        broadcastRoomState(roomId);
      },
    );

    socket.on(
      "resume-session",
      (
        { roomId, token }: { roomId: string; token: string },
        reply: (result: ResumeResult) => void,
      ) => {
        const room = rooms.get(roomId);
        const previousId =
          room &&
          Object.keys(room.tokens).find((id) => room.tokens[id] === token);
        if (!room || previousId === undefined) {
          reply({ ok: false, reason: "unknown-session" });
          return;
        }
        if (previousId !== socket.id) {
          const previous = io.sockets.sockets.get(previousId);
          presence.cancel(room, previousId);
          rekeyPlayer(room, previousId, socket.id);
          if (previous) {
            previous.leave(roomId);
            previous.emit("session-replaced", { roomId });
          }
        }
        socket.join(roomId);
        reply({
          ok: true,
          board: {
            ...assignment(socket.id, roomId, room),
            selected: [...room.marked[socket.id]],
          },
          summary: room.summary,
          readiness: room.summary
            ? {
                roomId,
                roundId: room.roundId,
                ready: [...room.ready].filter((id) => !room.offline.has(id)),
                members: Object.keys(room.usernames).filter(
                  (id) => !room.offline.has(id),
                ),
              }
            : null,
        });
        broadcastRoomState(roomId);
        updateReadiness(roomId, room);
      },
    );

    socket.on(
      "leave-room",
      ({ roomId, token }: { roomId: string; token?: string }) => {
        socket.leave(roomId);
        const room = rooms.get(roomId);
        const seat =
          token && room
            ? Object.keys(room.tokens).find((id) => room.tokens[id] === token)
            : undefined;
        removeRoomPlayer(seat ?? socket.id, roomId);
      },
    );

    function applyMark({
      roomId,
      index,
      roundId,
      marked,
    }: {
      roomId: string;
      index: number;
      roundId: string;
      marked?: boolean;
    }): boolean {
      const room = rooms.get(roomId);
      if (!room || roundId !== room.roundId) return false;
      const board = room.marked[socket.id];
      if (!board) return false;
      if (!Number.isInteger(index) || index < 0 || index >= board.length)
        return false;
      if (marked !== undefined && board[index] === marked) return true;
      if (room.summary) return false;
      board[index] = marked ?? !board[index];
      const text = room.boards[socket.id][index];
      broadcastRoomState(roomId);
      socket.to(roomId).emit("mark", {
        roomId,
        roundId: room.roundId,
        user: room.usernames[socket.id] ?? socket.id,
        text,
        marked: board[index],
      });
      if (checkBingo(board, room.size)) {
        room.summary = {
          roomId,
          roundId: room.roundId,
          size: room.size,
          winner: { id: socket.id, user: room.usernames[socket.id] },
          players: [
            socket.id,
            ...Object.keys(room.usernames).filter((id) => id !== socket.id),
          ].map((id) => ({
            id,
            user: room.usernames[id],
            markedCount: room.marked[id].filter(Boolean).length,
          })),
        };
        io.to(roomId).emit("round-ended", room.summary);
        updateReadiness(roomId, room);
      }
      return true;
    }

    socket.on("mark", (request) => {
      applyMark(request);
    });
    socket.on(
      "set-mark",
      (request: SetMarkRequest, reply: (result: MarkResult) => void) => {
        const accepted = applyMark(request);
        const room = rooms.get(request.roomId);
        reply({
          roomId: request.roomId,
          roundId: request.roundId,
          accepted,
          selected:
            room?.roundId === request.roundId
              ? [...(room.marked[socket.id] ?? [])]
              : [],
        });
      },
    );

    socket.on(
      "round-restart",
      ({ roomId, roundId }: { roomId: string; roundId: string }) => {
        const room = rooms.get(roomId);
        if (
          !room?.summary ||
          room.roundId !== roundId ||
          !(socket.id in room.usernames)
        )
          return;
        room.ready.add(socket.id);
        updateReadiness(roomId, room);
      },
    );

    socket.on("disconnect", (reason) => {
      roomWatchers.delete(socket.id);
      rooms.forEach((room, roomId) => {
        if (!(socket.id in room.marked)) return;
        if (resumeGraceMs > 0 && isRecoverableDisconnect(reason)) {
          presence.markOffline(roomId, room, socket.id);
          broadcastRoomState(roomId);
          updateReadiness(roomId, room);
        } else {
          removeRoomPlayer(socket.id, roomId);
        }
      });
    });
  });
}
