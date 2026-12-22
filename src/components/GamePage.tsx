import { ICONS } from "../data/icons";
import { UI } from "../data/uiTexts";
import type { BoardAssignment, PlayerIdentity } from "../types/bingo";
import BingoBoard from "./BingoBoard";
import CopyRoomButton from "./CopyRoomButton";

interface GamePageProps {
  board: BoardAssignment;
  boardKey: string;
  userName: string;
  players: PlayerIdentity[];
  selfId: string | undefined;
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
  function preview(text: string) {
    return text.length > 54 ? `${text.slice(0, 54)}…` : text;
  }

  return (
    <main>
      <div className="room-heading">
        <div>
          <span className="eyebrow">{UI.gameEyebrow}</span>
          <h1 tabIndex={-1}>
            {UI.roomPrefix} {board.roomId}
          </h1>
          <p className="room-subtitle">{UI.greeting(userName.trim())}</p>
          <CopyRoomButton roomId={board.roomId} />
        </div>
        <button type="button" className="secondary-button" onClick={onLeave}>
          {UI.leave}
        </button>
      </div>
      {offline && (
        <div className="offline-banner" role="status">
          {UI.connectionLost}
        </div>
      )}
      <div className="game-layout">
        <BingoBoard key={boardKey} board={board} disabled={offline} />
        <aside className="game-sidebar">
          <section className="sidebar-card">
            <h2>
              {UI.playersPrefix} ({players.length})
            </h2>
            <ul className="player-list">
              {players.map((player) => (
                <li
                  className={`player-entry${player.offline ? " is-offline" : ""}`}
                  key={player.id}
                >
                  <details>
                    <summary
                      className="player-chip"
                      aria-label={UI.showPlayerTiles(player.user)}
                    >
                      <span className="player-avatar" aria-hidden="true">
                        {player.user.charAt(0).toUpperCase()}
                      </span>
                      <span className="player-name">
                        {player.user}
                        {player.id === selfId ? UI.selfSuffix : ""}
                        {player.offline ? UI.offlineSuffix : ""}
                      </span>
                      <span className="player-chevron" aria-hidden="true">
                        {ICONS.chevron}
                      </span>
                    </summary>
                    <div className="player-marks">
                      <span className="player-marks-label">
                        {UI.markedTiles}
                      </span>
                      {player.markedTexts?.length ? (
                        <ul>
                          {player.markedTexts.map((text) => (
                            <li key={text}>{preview(text)}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{UI.noMarkedTiles}</p>
                      )}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
          <section className="sidebar-card">
            <span className="sidebar-ornament" aria-hidden="true">
              {ICONS.gift}
            </span>
            <h2>{UI.helpTitle}</h2>
            <p>{UI.helpCopy}</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
