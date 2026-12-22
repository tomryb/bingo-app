import {
  availableSizes,
  isTextSource,
  poolVersion,
  resolvePool,
} from "../shared/textPools";
import type { BoardAssignment } from "../types/bingo";

export const AVAILABLE_SIZES = availableSizes("custom");

export function isValidBoardAssignment(board: BoardAssignment): boolean {
  if (!isTextSource(board.source)) return false;
  const texts = resolvePool(board.source);
  return (
    board.textsVersion === poolVersion(board.source) &&
    availableSizes(board.source).includes(board.size) &&
    typeof board.roundId === "string" &&
    board.roundId.length > 0 &&
    Array.isArray(board.boardTexts) &&
    board.boardTexts.length === board.size * board.size &&
    board.boardTexts.every((text) => texts.includes(text)) &&
    new Set(board.boardTexts).size === board.boardTexts.length
  );
}
