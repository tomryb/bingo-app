import assert from "node:assert/strict";
import test from "node:test";
import type { ResumeResult } from "../../src/types/socket.ts";
import {
  dropConnection,
  type EventPayload,
  join,
  nextEvent,
  observe,
  roomInfo,
  startServer,
  sync,
  type TestSocket,
} from "./helpers.mts";

const GRACE_MS = 1500;
const withGrace = (ms = GRACE_MS) => ({ RESUME_GRACE_MS: String(ms) });

function resume(
  client: TestSocket,
  roomId: string,
  token: string,
): Promise<ResumeResult> {
  return client
    .timeout(3000)
    .emitWithAck("resume-session", { roomId, token }) as Promise<ResumeResult>;
}

function collect<K extends "user-left" | "player-offline-warning">(
  client: TestSocket,
  event: K,
) {
  const received: { at: number; value: EventPayload<K> }[] = [];
  const started = Date.now();
  client.on(event, ((value: EventPayload<K>) => {
    received.push({ at: Date.now() - started, value });
  }) as never);
  return received;
}

test("a lost connection keeps the player; resuming restores board, marks and the game", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace());
  const first = await connect();
  const second = await connect();
  const roomId = "resume-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  assert.ok(board.sessionToken);

  const ack = await first.timeout(3000).emitWithAck("set-mark", {
    roomId,
    roundId: board.roundId,
    index: 4,
    marked: true,
  });
  assert.equal(ack.accepted, true);

  const left = collect(second, "user-left");
  const offline = nextEvent(second, "player-offline");
  const offlineState = nextEvent(second, "room-state", (state) =>
    state.players.some((player) => player.offline),
  );
  const oldId = first.id;
  await dropConnection(first);
  assert.deepEqual(await offline, {
    roomId,
    id: oldId,
    user: "Ania",
    graceSeconds: 2,
  });
  assert.deepEqual(
    (await offlineState).players.map((player) => [player.user, player.offline]),
    [
      ["Ania", true],
      ["Kuba", false],
    ],
  );
  assert.deepEqual(left, []);

  const returned = await connect();
  const resumed = nextEvent(second, "player-resumed");
  const online = nextEvent(second, "room-state", (value) =>
    value.players.every((player) => !player.offline),
  );
  const result = await resume(returned, roomId, board.sessionToken);
  assert.equal(result.ok, true);
  assert.ok(result.ok);
  assert.deepEqual(result.board.boardTexts, board.boardTexts);
  assert.equal(result.board.roundId, board.roundId);
  assert.equal(result.board.sessionToken, board.sessionToken);
  assert.equal(result.board.selected?.[4], true);
  assert.equal(result.board.selected?.filter(Boolean).length, 1);
  assert.equal(result.summary, null);
  assert.deepEqual(await resumed, {
    roomId,
    id: returned.id,
    user: "Ania",
    previousId: oldId,
  });

  // The resumed player is a normal member again.
  const state = await online;
  assert.deepEqual(
    state.players.map((player) => [player.id, player.user]),
    [
      [returned.id, "Ania"],
      [second.id, "Kuba"],
    ],
  );
  const mark = nextEvent(second, "mark");
  returned.emit("mark", { roomId, roundId: board.roundId, index: 0 });
  assert.equal((await mark).user, "Ania");
  await new Promise((resolve) => setTimeout(resolve, GRACE_MS + 300));
  assert.deepEqual(left, []);
  assert.deepEqual(await sync(second, roomId), roomInfo(roomId, 3));
});

test("the other players are warned after a third and two thirds of the grace period, then the player is removed", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace(900));
  const first = await connect();
  const second = await connect();
  const roomId = "warning-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  const warnings = collect(second, "player-offline-warning");
  const left = collect(second, "user-left");
  const removed = nextEvent(second, "user-left");
  const lostId = first.id;
  await dropConnection(first);
  await removed;

  assert.equal(warnings.length, 2);
  assert.deepEqual(
    warnings.map(({ value }) => [value.id, value.user, value.roomId]),
    [
      [lostId, "Ania", roomId],
      [lostId, "Ania", roomId],
    ],
  );
  assert.ok(
    warnings[0].value.remainingSeconds >= warnings[1].value.remainingSeconds,
  );
  assert.ok(warnings[0].at < warnings[1].at);
  assert.ok(warnings[1].at < left[0].at);
  assert.deepEqual(left[0].value, { roomId, id: lostId, user: "Ania" });

  const late = await connect();
  assert.deepEqual(await resume(late, roomId, board.sessionToken ?? ""), {
    ok: false,
    reason: "unknown-session",
  });
});

test("resuming cancels the warnings and the removal", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace(900));
  const first = await connect();
  const second = await connect();
  const roomId = "cancel-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  const warnings = collect(second, "player-offline-warning");
  const left = collect(second, "user-left");
  await dropConnection(first);
  const returned = await connect();
  assert.equal(
    (await resume(returned, roomId, board.sessionToken ?? "")).ok,
    true,
  );
  await new Promise((resolve) => setTimeout(resolve, 1300));
  assert.deepEqual(warnings, []);
  assert.deepEqual(left, []);
});

test("leaving explicitly or disconnecting on purpose removes the player at once and ends the session", async (t) => {
  const connect = await startServer(t, withGrace(60000));
  const first = await connect();
  const second = await connect();
  const third = await connect();
  const roomId = "explicit-room";
  const firstBoard = await join(first, roomId, "Ania");
  const secondBoard = await join(second, roomId, "Kuba");
  await join(third, roomId, "Ola");
  const left = nextEvent(
    third,
    "user-left",
    (player) => player.user === "Ania",
  );
  first.emit("leave-room", { roomId });
  assert.equal((await left).user, "Ania");
  const gone = nextEvent(
    third,
    "user-left",
    (player) => player.user === "Kuba",
  );
  second.disconnect();
  assert.equal((await gone).user, "Kuba");

  const returned = await connect();
  for (const token of [firstBoard.sessionToken, secondBoard.sessionToken]) {
    assert.deepEqual(await resume(returned, roomId, token ?? ""), {
      ok: false,
      reason: "unknown-session",
    });
  }
});

test("a player who leaves while offline frees the seat from a new connection; a wrong token frees nothing", async (t) => {
  const connect = await startServer(t, withGrace(60000));
  const first = await connect();
  const second = await connect();
  const roomId = "offline-leave-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  await dropConnection(first);

  const stranger = await connect();
  stranger.emit("leave-room", { roomId, token: "guess" });
  await sync(stranger, roomId);
  const stillThere = nextEvent(second, "room-state");
  const returned = await connect();
  const peer = await connect();
  await join(peer, roomId, "Ola");
  assert.deepEqual(
    (await stillThere).players.map((player) => player.user),
    ["Ania", "Kuba", "Ola"],
  );

  const left = nextEvent(
    second,
    "user-left",
    (player) => player.user === "Ania",
  );
  returned.emit("leave-room", { roomId, token: board.sessionToken });
  assert.equal((await left).user, "Ania");
  assert.deepEqual(await resume(returned, roomId, board.sessionToken ?? ""), {
    ok: false,
    reason: "unknown-session",
  });
  // The name is free again right away.
  const rejoined = await connect();
  assert.equal((await join(rejoined, roomId, "Ania")).roomId, roomId);
});

test("a name stays taken while its player is offline", async (t) => {
  const connect = await startServer(t, withGrace());
  const first = await connect();
  const second = await connect();
  const roomId = "name-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  await dropConnection(first);
  const newcomer = await connect();
  const rejected = nextEvent(newcomer, "join-rejected");
  newcomer.emit("join-room", {
    roomId,
    user: "ania",
    size: 3,
    occasion: board.occasion,
    source: board.source,
    textsVersion: board.textsVersion,
  });
  assert.equal((await rejected).reason, "name-taken");
});

test("tokens are secret per room and a wrong token never takes over a seat", async (t) => {
  const connect = await startServer(t, withGrace());
  const first = await connect();
  const roomId = "secret-room";
  const board = await join(first, roomId, "Ania");
  await join(await connect(), "other-room", "Kuba");
  const thief = await connect();
  for (const attempt of [
    { roomId, token: "guess" },
    { roomId: "other-room", token: board.sessionToken ?? "" },
    { roomId: "missing-room", token: board.sessionToken ?? "" },
  ]) {
    assert.deepEqual(
      await thief.timeout(3000).emitWithAck("resume-session", attempt),
      { ok: false, reason: "unknown-session" },
    );
  }
  assert.deepEqual(await sync(thief, roomId), roomInfo(roomId, 3));
  const stillMember = nextEvent(first, "mark");
  const second = await connect();
  await join(second, roomId, "Ola");
  second.emit("mark", { roomId, roundId: board.roundId, index: 1 });
  assert.equal((await stillMember).user, "Ola");
});

test("a new connection with the same token replaces the old one", async (t) => {
  const connect = await startServer(t, withGrace());
  const old = await connect();
  const peer = await connect();
  const roomId = "replace-room";
  const board = await join(old, roomId, "Ania");
  await join(peer, roomId, "Kuba");
  const replaced = nextEvent(old, "session-replaced");
  const fresh = await connect();
  assert.equal(
    (await resume(fresh, roomId, board.sessionToken ?? "")).ok,
    true,
  );
  assert.deepEqual(await replaced, { roomId });

  // The old socket no longer acts for the player.
  const marks = observe(peer);
  old.emit("mark", { roomId, roundId: board.roundId, index: 0 });
  await sync(old, roomId);
  await sync(peer, roomId);
  assert.deepEqual(marks.marks, []);
  const mark = nextEvent(peer, "mark");
  fresh.emit("mark", { roomId, roundId: board.roundId, index: 0 });
  assert.equal((await mark).user, "Ania");
});

test("an offline player does not block a rematch during the grace period", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace(900));
  const first = await connect();
  const second = await connect();
  const roomId = "rematch-room";
  const board = await join(first, roomId, "Ania");
  const secondBoard = await join(second, roomId, "Kuba");
  const ended = nextEvent(second, "round-ended");
  for (const index of [0, 1, 2]) {
    first.emit("mark", { roomId, roundId: board.roundId, index });
  }
  const summary = await ended;

  await dropConnection(second);
  const restarted = nextEvent(first, "join-accepted", () => true, 4000);
  first.emit("round-restart", { roomId, roundId: summary.roundId });
  const newBoard = await restarted;
  assert.notEqual(newBoard.roundId, summary.roundId);
  const result = await resume(
    await connect(),
    roomId,
    secondBoard.sessionToken ?? "",
  );
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error("Resume failed");
  assert.equal(result.board.roundId, newBoard.roundId);
  assert.deepEqual(result.board.selected, Array<boolean>(9).fill(false));
  assert.deepEqual((await sync(first, roomId)).size, 3);
});

test("after the final a returning player gets the shared summary and readiness with remapped ids", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace());
  const first = await connect();
  const second = await connect();
  const roomId = "final-room";
  const board = await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  const ended = nextEvent(second, "round-ended");
  for (const index of [0, 1, 2]) {
    first.emit("mark", { roomId, roundId: board.roundId, index });
  }
  const summary = await ended;
  const oldId = first.id;
  await dropConnection(first);

  const returned = await connect();
  const result = await resume(returned, roomId, board.sessionToken ?? "");
  if (!result.ok) throw new Error("Resume failed");
  const finalSummary = result.summary;
  if (!finalSummary) throw new Error("Missing summary");
  assert.equal(finalSummary.roundId, summary.roundId);
  assert.equal(finalSummary.occasion, board.occasion);
  assert.equal(finalSummary.winner.id, returned.id);
  assert.notEqual(finalSummary.winner.id, oldId);
  assert.deepEqual(
    finalSummary.players.map((player) => [player.id, player.markedCount]),
    [
      [returned.id, 3],
      [second.id, 0],
    ],
  );
  assert.deepEqual(result.readiness?.members, [returned.id, second.id]);
  assert.deepEqual(result.readiness?.ready, []);
  assert.equal(result.board.selected?.filter(Boolean).length, 3);
});

test("the last player keeps the room during the grace period and can resume; otherwise it disappears", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t, withGrace(900));
  const solo = await connect();
  const watcher = await connect();
  const roomId = "solo-room";
  const board = await join(solo, roomId, "Ania");
  await dropConnection(solo);
  assert.deepEqual(await sync(watcher, roomId), roomInfo(roomId, 3));
  const returned = await connect();
  assert.equal(
    (await resume(returned, roomId, board.sessionToken ?? "")).ok,
    true,
  );

  const gone = nextEvent(
    watcher,
    "room-info",
    (info) => info.size === null,
    4000,
  );
  await watcher.timeout(3000).emitWithAck("watch-room", { roomId });
  await dropConnection(returned);
  assert.deepEqual(await gone, roomInfo(roomId, null));
});

test("without a grace period a lost connection removes the player immediately", async (t) => {
  const connect = await startServer(t, withGrace(0));
  const first = await connect();
  const second = await connect();
  const roomId = "no-grace-room";
  await join(first, roomId, "Ania");
  await join(second, roomId, "Kuba");
  const left = nextEvent(second, "user-left");
  await dropConnection(first);
  assert.equal((await left).user, "Ania");
});
