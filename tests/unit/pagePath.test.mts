import assert from "node:assert/strict";
import test from "node:test";
import { OCCASION_IDS } from "../../src/data/occasionIds.ts";
import { isReservedRoomName } from "../../src/shared/roomNames.ts";
import { buildPagePath, parsePagePath } from "../../src/utils/pagePath.ts";

test("game, summary and lobby addresses carry the occasion before the room", () => {
  assert.equal(
    buildPagePath("easter", "Wesoły pokój", false),
    "/easter/Weso%C5%82y%20pok%C3%B3j",
  );
  assert.equal(
    buildPagePath("new-year", "a/b #?", true),
    "/new-year/a%2Fb%20%23%3F/podsumowanie",
  );
  assert.equal(buildPagePath("summer", undefined, false), "/");
});

test("addresses round-trip for every occasion and awkward room names", () => {
  for (const occasion of OCCASION_IDS) {
    for (const roomId of ["room", "Zażółć / #? 100%", "easter"]) {
      for (const summary of [false, true]) {
        assert.deepEqual(
          parsePagePath(buildPagePath(occasion, roomId, summary)),
          {
            roomId,
            occasion,
          },
        );
      }
    }
  }
});

test("older links without an occasion still open the room", () => {
  assert.deepEqual(parsePagePath("/pok%C3%B3j"), {
    roomId: "pokój",
    occasion: null,
  });
  assert.deepEqual(parsePagePath("/pok%C3%B3j/"), {
    roomId: "pokój",
    occasion: null,
  });
  assert.deepEqual(parsePagePath("/pokój/podsumowanie"), {
    roomId: "pokój",
    occasion: null,
  });
  // A room that happens to be called like an occasion is still a room.
  assert.deepEqual(parsePagePath("/easter"), {
    roomId: "easter",
    occasion: null,
  });
  // No room is named "podsumowanie", so this is the summary of room "easter".
  assert.deepEqual(parsePagePath("/easter/podsumowanie"), {
    roomId: "easter",
    occasion: null,
  });
});

test("the reserved room name is never read as a room", () => {
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    for (const path of [
      "/podsumowanie",
      "/Podsumowanie",
      "/easter/PODSUMOWANIE/podsumowanie",
      "/easter/%20podsumowanie%20",
    ]) {
      assert.equal(parsePagePath(path), null, path);
    }
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(isReservedRoomName("podsumowanie"), true);
  assert.equal(isReservedRoomName("  Podsumowanie "), true);
  assert.equal(isReservedRoomName("podsumowanie-ani"), false);
});

test("malformed or unknown addresses are ignored", () => {
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    for (const path of [
      "/",
      "",
      "/%E0%A4%A",
      `/${"a".repeat(81)}`,
      "/pokój/inny",
      "/birthday/room",
      "/easter/room/extra",
      "/easter/room/podsumowanie/more",
      "/easter//room",
      "/easter/%20",
    ]) {
      assert.equal(parsePagePath(path), null, path);
    }
  } finally {
    console.warn = originalWarn;
  }
});
