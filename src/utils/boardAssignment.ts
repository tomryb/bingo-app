import {
  availableSizes,
  isOccasionId,
  isTextSource,
  poolVersion,
  resolvePool,
} from "../shared/textPools";
import type { BoardAssignment } from "../types/bingo";

export function isValidBoardAssignment(board: BoardAssignment): boolean {
  if (!isOccasionId(board.occasion) || !isTextSource(board.source))
    return false;
  const settings = { occasion: board.occasion, source: board.source };
  const pool = new Set(resolvePool(settings));
  return (
    board.textsVersion === poolVersion(settings) &&
    availableSizes(settings).includes(board.size) &&
    typeof board.roundId === "string" &&
    board.roundId.length > 0 &&
    Array.isArray(board.boardTexts) &&
    board.boardTexts.length === board.size * board.size &&
    board.boardTexts.every((text) => pool.has(text)) &&
    new Set(board.boardTexts).size === board.boardTexts.length &&
    (board.selected === undefined ||
      (Array.isArray(board.selected) &&
        board.selected.length === board.size * board.size &&
        board.selected.every((value) => typeof value === "boolean")))
  );
}
