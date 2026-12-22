import type { FormEvent } from "react";
import AppLayout from "./components/AppLayout";
import GamePage from "./components/GamePage";
import LobbyPage from "./components/LobbyPage";
import NotificationControls from "./components/NotificationControls";
import SummaryPage from "./components/SummaryPage";
import { useGameSession } from "./hooks/useGameSession";
import { useLobbyPreferences } from "./hooks/useLobbyPreferences";
import { useNotificationFeedback } from "./hooks/useNotificationFeedback";
import { usePageLocation } from "./hooks/usePageLocation";
import { useRoomPreview } from "./hooks/useRoomPreview";
import { useScreenWakeLock } from "./hooks/useScreenWakeLock";

export default function App() {
  const preferences = useLobbyPreferences();
  const feedback = useNotificationFeedback();
  const session = useGameSession(
    preferences.setSize,
    preferences.setSource,
    feedback.signal,
  );
  useScreenWakeLock(Boolean(session.board) && !session.summary);
  const preview = useRoomPreview(
    preferences.roomId,
    session.connected && !session.board,
  );
  usePageLocation(session.board?.roomId, Boolean(session.summary));

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preferences.sizes.length === 0) return;
    session.join({
      roomId: preferences.roomId,
      size: preview.info?.size ?? preferences.size,
      user: preferences.userName,
      source:
        preview.info?.size !== null && preview.info
          ? (preview.info.source ?? "custom")
          : preferences.source,
    });
  }

  return (
    <AppLayout connected={session.connected}>
      {!session.board ? (
        <LobbyPage
          preferences={preferences}
          preview={preview}
          connected={session.connected}
          joining={session.joining}
          resuming={session.resuming}
          onJoin={join}
        />
      ) : session.summary ? (
        <SummaryPage
          summary={session.summary}
          readiness={session.readiness}
          selfId={session.selfId}
          onRestart={session.restart}
          onLeave={session.leave}
        />
      ) : (
        <GamePage
          board={session.board}
          boardKey={session.boardKey ?? session.board.roundId}
          userName={preferences.userName}
          players={session.players}
          selfId={session.selfId}
          offline={session.offline}
          onLeave={session.leave}
        />
      )}
      <NotificationControls feedback={feedback} />
    </AppLayout>
  );
}
