import assert from "node:assert/strict";
import test from "node:test";
import texts from "../../src/data/texts.ts";
import { poolVersion, resolvePool } from "../../src/shared/textPools.ts";
import { TEXTS_VERSION } from "../../src/textsVersion.ts";
import type { BoardAssignment } from "../../src/types/bingo.ts";
import { isValidBoardAssignment } from "../../src/utils/boardAssignment.ts";
import { getAvailableBoardSizes } from "../../src/utils/boardSize.ts";

test("board assignments reject duplicates, unknown texts and outdated versions", () => {
  const board: BoardAssignment = {
    roomId: "test",
    roundId: "round",
    size: 3,
    source: "custom",
    boardTexts: texts.slice(0, 9),
    textsVersion: TEXTS_VERSION,
  };
  assert.equal(isValidBoardAssignment(board), true);
  assert.equal(
    isValidBoardAssignment({ ...board, textsVersion: "old" }),
    false,
  );
  assert.equal(isValidBoardAssignment({ ...board, roundId: "" }), false);
  assert.equal(
    isValidBoardAssignment({ ...board, boardTexts: Array(9).fill(texts[0]) }),
    false,
  );
  assert.equal(
    isValidBoardAssignment({
      ...board,
      boardTexts: [...texts.slice(0, 8), "unknown"],
    }),
    false,
  );
  assert.equal(isValidBoardAssignment({ ...board, size: 4 }), false);
});

test("custom and Marta pools have independent identities and versions", () => {
  assert.equal(poolVersion("custom"), TEXTS_VERSION);
  assert.notEqual(poolVersion("custom"), poolVersion("marta"));
  assert.notEqual(resolvePool("custom"), resolvePool("marta"));
  assert.equal(resolvePool("marta").length, 20);
  assert.equal(new Set(resolvePool("marta")).size, 20);
  assert.deepEqual(
    getAvailableBoardSizes(new Set(resolvePool("marta")).size),
    [3, 4],
  );
});
