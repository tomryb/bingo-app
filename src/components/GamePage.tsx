import { UI } from "../data/uiTexts";
import type { BoardAssignment, RoomPlayer } from "../types/bingo";
import { getOccasion } from "../utils/occasion";
import BingoBoard from "./BingoBoard";
import CopyRoomButton from "./CopyRoomButton";

interface GamePageProps {
  board: BoardAssignment;
  boardKey: string;
  userName: string;
  players: RoomPlayer[];
  selfId: string | undefined;
  /** True while the connection is lost and the game awaits a resume. */
  offline: boolean;
  onLeave: () => void;
}

export default function GamePage({
  board,
  boardKey,
  userName,
  players,
  selfId,
  offline,
  onLeave,
}: GamePageProps) {
  const content = getOccasion(board.occasion);
  return (
    <main>
      <div className="room-heading">
        <div>
          <span className="eyebrow">{content.gameEyebrow}</span>
          <h1 tabIndex={-1}>
            {UI.roomPrefix} {board.roomId}
          </h1>
          <p className="room-subtitle">{content.greeting(userName.trim())}</p>
          <CopyRoomButton roomId={board.roomId} occasion={board.occasion} />
        </div>
        <button type="button" className="secondary-button" onClick={onLeave}>
          {UI.leave}
        </button>
      </div>
      {offline && (
        <div className="offline-banner" role="status">
          <span aria-hidden="true">{content.icons.offline}</span>{" "}
          {UI.offlineBanner}
        </div>
      )}
      <div className="game-layout">
        <BingoBoard key={boardKey} board={board} disabled={offline} />
        <aside className="game-sidebar">
          <section className="sidebar-card">
            <h2>
              {content.playersTitle} ({players.length})
            </h2>
            <ul className="player-list">
              {players.map((player) => (
                <li
                  className={`player-chip${player.offline ? " is-offline" : ""}`}
                  key={player.id}
                >
                  <span className="player-avatar" aria-hidden="true">
                    {player.user.charAt(0).toUpperCase()}
                    {player.offline && (
                      <span className="player-status">
                        {content.icons.offline}
                      </span>
                    )}
                  </span>
                  <span>
                    {player.user}
                    {player.id === selfId ? UI.selfSuffix : ""}
                    {player.offline ? UI.offlineSuffix : ""}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="sidebar-card">
            <span className="sidebar-ornament" aria-hidden="true">
              {content.icons.sidebar}
            </span>
            <h2>{content.helpTitle}</h2>
            <p>{UI.helpCopy}</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
