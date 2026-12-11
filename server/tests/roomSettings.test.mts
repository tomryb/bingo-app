import assert from "node:assert/strict";
import test from "node:test";
import { OCCASION_IDS, TEXT_SOURCES } from "../../src/data/occasionIds.ts";
import { poolVersion, resolvePool } from "../../src/shared/textPools.ts";
import type { RoomSettings } from "../../src/types/occasion.ts";
import {
  emitRaw,
  join,
  nextEvent,
  roomInfo,
  startServer,
  sync,
  TEST_SETTINGS,
} from "./helpers.mts";

test("every occasion and text source creates a room with its own settings and pool", {
  timeout: 30000,
}, async (t) => {
  const connect = await startServer(t);
  for (const occasion of OCCASION_IDS) {
    for (const source of TEXT_SOURCES) {
      const settings: RoomSettings = { occasion, source };
      const roomId = `room-${occasion}-${source}`;
      const first = await connect();
      const second = await connect();
      assert.deepEqual(await sync(first, roomId), roomInfo(roomId, null));
      const board = await join(first, roomId, "Ania", 3, undefined, settings);
      assert.equal(board.occasion, occasion);
      assert.equal(board.source, source);
      assert.equal(board.textsVersion, poolVersion(settings));
      assert.equal(typeof board.sessionToken, "string");
      assert.ok(
        board.boardTexts.every((text) => resolvePool(settings).includes(text)),
      );
      assert.deepEqual(
        await sync(second, roomId),
        roomInfo(roomId, 3, settings),
      );
      const state = nextEvent(
        first,
        "room-state",
        (value) => value.players.length === 2,
      );
      const other = await join(second, roomId, "Kuba", 5, undefined, settings);
      assert.equal(other.occasion, occasion);
      assert.equal(other.size, 3);
      assert.notEqual(other.sessionToken, board.sessionToken);
      const roomState = await state;
      assert.equal(roomState.occasion, occasion);
      assert.equal(roomState.source, source);
      assert.equal(roomState.textsVersion, poolVersion(settings));
      first.disconnect();
      second.disconnect();
    }
  }
});

test("an existing room rejects other settings with its authoritative ones and allows a retry", async (t) => {
  const connect = await startServer(t);
  const first = await connect();
  const second = await connect();
  const roomId = "settings-race";
  const wedding: RoomSettings = { occasion: "wedding", source: "preset" };
  const summer: RoomSettings = { occasion: "summer", source: "custom" };
  await join(first, roomId, "Ania", 3, undefined, wedding);

  const rejected = nextEvent(second, "join-rejected");
  second.emit("join-room", {
    roomId,
    user: "Kuba",
    size: 3,
    ...summer,
    textsVersion: poolVersion(summer),
    joinRequestId: "race",
  });
  assert.deepEqual(await rejected, {
    reason: "room-settings-changed",
    joinRequestId: "race",
    serverTextsVersion: poolVersion(wedding),
    roomSettings: { ...wedding, textsVersion: poolVersion(wedding) },
  });
  assert.deepEqual(await sync(second, roomId), roomInfo(roomId, 3, wedding));
  const board = await join(second, roomId, "Kuba", 3, "retry", wedding);
  assert.equal(board.occasion, "wedding");
  assert.equal(board.joinRequestId, "retry");
});

test("simultaneous creation with different settings keeps one room's settings", async (t) => {
  const connect = await startServer(t);
  const clients = [await connect(), await connect()];
  const roomId = "simultaneous";
  const requested: RoomSettings[] = [
    { occasion: "easter", source: "preset" },
    { occasion: "new-year", source: "preset" },
  ];
  const outcomes = clients.map((client) =>
    Promise.race([
      nextEvent(client, "join-accepted").then((board) => ({
        accepted: true as const,
        board,
      })),
      nextEvent(client, "join-rejected").then((error) => ({
        accepted: false as const,
        error,
      })),
    ]),
  );
  clients.forEach((client, index) => {
    client.emit("join-room", {
      roomId,
      user: `Gracz${index}`,
      size: 3,
      ...requested[index],
      textsVersion: poolVersion(requested[index]),
    });
  });
  const results = await Promise.all(outcomes);
  const winner = results.findIndex((result) => result.accepted);
  assert.equal(results.filter((result) => result.accepted).length, 1);
  const loser = results[1 - winner];
  assert.ok(!loser.accepted);
  assert.equal(loser.error.reason, "room-settings-changed");
  assert.deepEqual(loser.error.roomSettings, {
    ...requested[winner],
    textsVersion: poolVersion(requested[winner]),
  });
  assert.deepEqual(
    await sync(clients[1 - winner], roomId),
    roomInfo(roomId, 3, requested[winner]),
  );
});

test("a client with the right settings but outdated content is rejected with a version error", async (t) => {
  const connect = await startServer(t);
  const client = await connect();
  const settings: RoomSettings = { occasion: "easter", source: "preset" };
  const mismatch = nextEvent(client, "texts-version-mismatch");
  const rejected = nextEvent(client, "join-rejected");
  client.emit("join-room", {
    roomId: "old-content",
    user: "Ania",
    size: 3,
    ...settings,
    textsVersion: "stale",
  });
  assert.deepEqual(await mismatch, {
    client: "stale",
    server: poolVersion(settings),
  });
  assert.equal((await rejected).reason, "texts-version-mismatch");
  // The version covers the set identity, not just the text hash.
  const other: RoomSettings = { occasion: "easter", source: "custom" };
  assert.notEqual(poolVersion(settings), poolVersion(other));
  assert.deepEqual(
    await sync(client, "old-content"),
    roomInfo("old-content", null),
  );
});

test("clients that do not send settings are told to update instead of getting a default theme", async (t) => {
  const connect = await startServer(t);
  const client = await connect();
  const rejected = nextEvent(client, "join-rejected");
  emitRaw(client, "join-room", {
    roomId: "legacy",
    user: "Ania",
    size: 3,
    textsVersion: "legacy-version",
    joinRequestId: "legacy-join",
  });
  assert.deepEqual(await rejected, {
    reason: "client-outdated",
    joinRequestId: "legacy-join",
  });
  assert.equal((await sync(client, "legacy")).size, null);
});

test("the room name used in summary addresses is reserved", async (t) => {
  const connect = await startServer(t);
  const client = await connect();
  for (const roomId of ["podsumowanie", "  Podsumowanie  ", "PODSUMOWANIE"]) {
    const rejected = nextEvent(client, "join-rejected");
    client.emit("join-room", {
      roomId,
      user: "Ania",
      size: 3,
      ...TEST_SETTINGS,
      textsVersion: poolVersion(TEST_SETTINGS),
      joinRequestId: "reserved",
    });
    assert.deepEqual(await rejected, {
      reason: "room-name-reserved",
      joinRequestId: "reserved",
    });
    assert.equal((await sync(client, roomId)).size, null);
  }
  // Similar names are fine.
  const board = await join(client, "podsumowanie-ani", "Ania");
  assert.equal(board.roomId, "podsumowanie-ani");
});

test("pool size limits the board: the author's pool cannot fill 5x5 while presets can", async (t) => {
  const connect = await startServer(t);
  const client = await connect();
  const custom: RoomSettings = { occasion: "easter", source: "custom" };
  const rejected = nextEvent(client, "join-rejected");
  client.emit("join-room", {
    roomId: "too-big",
    user: "Ania",
    size: 5,
    ...custom,
    textsVersion: poolVersion(custom),
  });
  assert.equal((await rejected).reason, "not-enough-texts");
  const preset: RoomSettings = { occasion: "easter", source: "preset" };
  const board = await join(client, "big-enough", "Ania", 5, undefined, preset);
  assert.equal(board.boardTexts.length, 25);
});

test("rooms with different occasions run side by side; finals and rematches keep each room's variant", {
  timeout: 20000,
}, async (t) => {
  const connect = await startServer(t);
  const summer: RoomSettings = { occasion: "summer", source: "preset" };
  const wedding: RoomSettings = { occasion: "wedding", source: "preset" };
  const a1 = await connect();
  const a2 = await connect();
  const b1 = await connect();
  const boardA = await join(a1, "room-a", "Ania", 3, undefined, summer);
  await join(a2, "room-a", "Kuba", 3, undefined, summer);
  const boardB = await join(b1, "room-b", "Ola", 3, undefined, wedding);
  assert.ok(
    boardA.boardTexts.every((text) => resolvePool(summer).includes(text)),
  );
  assert.ok(
    boardB.boardTexts.every((text) => resolvePool(wedding).includes(text)),
  );

  const ended = nextEvent(a2, "round-ended");
  for (const index of [0, 1, 2]) {
    a1.emit("mark", { roomId: "room-a", roundId: boardA.roundId, index });
  }
  const summary = await ended;
  assert.equal(summary.occasion, "summer");
  assert.equal(summary.source, "preset");

  // Joining after the final gets the summary with the room's variant.
  const late = await connect();
  const lateSummary = nextEvent(late, "round-ended");
  await join(late, "room-a", "Iga", 3, undefined, summer);
  assert.equal((await lateSummary).occasion, "summer");

  const restarted = [a1, a2, late].map((client) =>
    nextEvent(client, "join-accepted"),
  );
  for (const client of [a1, a2, late]) {
    client.emit("round-restart", {
      roomId: "room-a",
      roundId: summary.roundId,
    });
  }
  for (const next of await Promise.all(restarted)) {
    assert.equal(next.occasion, "summer");
    assert.equal(next.textsVersion, poolVersion(summer));
    assert.ok(
      next.boardTexts.every((text) => resolvePool(summer).includes(text)),
    );
  }
  assert.deepEqual(await sync(b1, "room-b"), roomInfo("room-b", 3, wedding));
});
