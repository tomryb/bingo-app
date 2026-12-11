import assert from "node:assert/strict";
import test from "node:test";
import { OCCASION_IDS, TEXT_SOURCES } from "../../src/data/occasionIds.ts";
import { poolVersion, resolvePool } from "../../src/shared/textPools.ts";
import type { BoardAssignment } from "../../src/types/bingo.ts";
import type { RoomSettings } from "../../src/types/occasion.ts";
import { isValidBoardAssignment } from "../../src/utils/boardAssignment.ts";

function assignment(settings: RoomSettings, size = 3): BoardAssignment {
  return {
    ...settings,
    roomId: "test",
    roundId: "round",
    size: size as 3,
    boardTexts: resolvePool(settings).slice(0, size * size) as string[],
    textsVersion: poolVersion(settings),
  };
}

test("board assignments reject duplicates, unknown texts and outdated versions", () => {
  const board = assignment({ occasion: "christmas", source: "custom" });
  assert.equal(isValidBoardAssignment(board), true);
  assert.equal(
    isValidBoardAssignment({ ...board, textsVersion: "old" }),
    false,
  );
  assert.equal(isValidBoardAssignment({ ...board, roundId: "" }), false);
  assert.equal(
    isValidBoardAssignment({
      ...board,
      boardTexts: Array(9).fill(board.boardTexts[0]),
    }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({
      ...board,
      boardTexts: [...board.boardTexts.slice(0, 8), "unknown"],
    }),
    false,
  );
  assert.equal(isValidBoardAssignment({ ...board, size: 4 }), false);
});

test("every occasion and source yields a valid assignment only for its own pool", () => {
  for (const occasion of OCCASION_IDS) {
    for (const source of TEXT_SOURCES) {
      const board = assignment({ occasion, source });
      assert.equal(
        isValidBoardAssignment(board),
        true,
        `${occasion}/${source}`,
      );
    }
  }
  // Texts from another occasion's preset never pass, even with its own version.
  const easter = assignment({ occasion: "easter", source: "preset" });
  const summer = assignment({ occasion: "summer", source: "preset" });
  assert.equal(
    isValidBoardAssignment({ ...easter, boardTexts: summer.boardTexts }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({ ...easter, textsVersion: summer.textsVersion }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({ ...easter, occasion: "summer" }),
    false,
  );
});

test("unknown identifiers from the network are rejected, not replaced by a default", () => {
  const board = assignment({ occasion: "wedding", source: "preset" });
  assert.equal(
    isValidBoardAssignment({ ...board, occasion: "birthday" as never }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({ ...board, source: "shared" as never }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({ ...board, occasion: undefined as never }),
    false,
  );
});

test("a resumed board must carry marks matching its size", () => {
  const board = assignment({ occasion: "easter", source: "preset" });
  assert.equal(
    isValidBoardAssignment({ ...board, selected: Array(9).fill(false) }),
    true,
  );
  assert.equal(
    isValidBoardAssignment({ ...board, selected: Array(8).fill(false) }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({ ...board, selected: Array(9).fill("yes") }),
    false,
  );
});
