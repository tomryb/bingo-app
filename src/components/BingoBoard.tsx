import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { ICONS } from "../data/icons";
import { UI } from "../data/uiTexts";
import { socket } from "../socket";
import type { BoardAssignment } from "../types/bingo";
import type { SetMarkRequest } from "../types/socket";
import { findBingoLine } from "../utils/checkBingo";
import { getOccasion } from "../utils/occasion";

interface BingoBoardProps {
  board: BoardAssignment;
  disabled?: boolean;
}

export default function BingoBoard({
  board,
  disabled = false,
}: BingoBoardProps) {
  const { size, roomId, boardTexts } = board;
  const content = getOccasion(board.occasion);
  const tileIcons = content.icons.tiles;
  const [selected, setSelected] = useState<boolean[]>(
    () => board.selected ?? Array<boolean>(size * size).fill(false),
  );
  const winningLine = findBingoLine(selected, size);
  const markedCount = selected.filter(Boolean).length;
  const pending = useRef<SetMarkRequest | null>(null);
  const active = useRef(true);
  const [waiting, setWaiting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [unmarkIndex, setUnmarkIndex] = useState<number | null>(null);
  const unmarkDialog = useRef<HTMLDialogElement | null>(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (unmarkIndex !== null) unmarkDialog.current?.showModal();
    else unmarkDialog.current?.close();
  }, [unmarkIndex]);

  function sendMark(request: SetMarkRequest) {
    setRetrying(false);
    socket.timeout(5000).emit("set-mark", request, (error, result) => {
      if (!active.current || pending.current !== request) return;
      if (
        error ||
        typeof result !== "object" ||
        result === null ||
        result.roomId !== roomId ||
        result.roundId !== board.roundId ||
        typeof result.accepted !== "boolean" ||
        !Array.isArray(result.selected) ||
        result.selected.length !== size * size ||
        !result.selected.every((value) => typeof value === "boolean")
      ) {
        setRetrying(true);
        toast.error(UI.markTimeout, { id: "mark-error" });
        return;
      }
      pending.current = null;
      setWaiting(false);
      setSelected(result.selected);
      if (!result.accepted) toast.error(UI.markRejected, { id: "mark-error" });
      else toast.dismiss("mark-error");
    });
  }

  function toggle(index: number) {
    if (pending.current) return;
    if (selected[index]) {
      setUnmarkIndex(index);
      return;
    }
    applyToggle(index);
  }

  function applyToggle(index: number) {
    if (pending.current) return;
    const copy = [...selected];
    copy[index] = !copy[index];
    setSelected(copy);
    const request = {
      roomId,
      index,
      roundId: board.roundId,
      marked: copy[index],
    };
    pending.current = request;
    setWaiting(true);
    sendMark(request);
  }

  function cancelUnmark() {
    setUnmarkIndex(null);
  }

  function confirmUnmark() {
    const index = unmarkIndex;
    setUnmarkIndex(null);
    if (index !== null) applyToggle(index);
  }

  return (
    <section className="board-panel" aria-label={UI.boardLabel}>
      <div className="board-heading">
        <div>
          <h2>{content.boardTitle}</h2>
          <p>{UI.boardIntro}</p>
        </div>
        <span className="board-count" aria-live="polite">
          {markedCount} / {size * size}
        </span>
      </div>
      {winningLine && (
        <div className="win-banner" role="status">
          {UI.winBanner}
        </div>
      )}
      {retrying && (
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            if (pending.current) sendMark(pending.current);
          }}
        >
          {UI.retryMark}
        </button>
      )}
      <div
        className="bingo-grid"
        data-size={size}
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {boardTexts.map((text, i) => (
          <button
            type="button"
            key={text}
            onClick={() => toggle(i)}
            disabled={waiting || disabled}
            aria-pressed={selected[i]}
            className={`bingo-tile${selected[i] ? " is-selected" : ""}${winningLine?.includes(i) ? " is-winning" : ""}`}
          >
            {selected[i] && (
              <span className="tile-check" aria-hidden="true">
                {ICONS.check}
              </span>
            )}
            <span className="tile-icon" aria-hidden="true">
              {tileIcons[i % tileIcons.length]}
            </span>
            <span className="tile-text">{text}</span>
          </button>
        ))}
      </div>
      <p className="board-hint">{UI.boardHint}</p>
      <dialog
        ref={unmarkDialog}
        className="confirm-dialog"
        aria-labelledby="unmark-title"
        aria-describedby="unmark-description"
        onCancel={(event) => {
          event.preventDefault();
          cancelUnmark();
        }}
      >
        <span className="confirm-dialog-icon" aria-hidden="true">
          {ICONS.bell}
        </span>
        <h2 id="unmark-title">{UI.unmarkTitle}</h2>
        <p id="unmark-description">
          {UI.confirmUnmark(
            unmarkIndex === null ? "" : boardTexts[unmarkIndex],
          )}
        </p>
        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={cancelUnmark}
          >
            {UI.keepMarked}
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={confirmUnmark}
          >
            {UI.unmarkTile}
          </button>
        </div>
      </dialog>
    </section>
  );
}
