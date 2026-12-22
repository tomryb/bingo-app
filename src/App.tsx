import type { FormEvent } from "react";
import AppLayout from "./components/AppLayout";
import GamePage from "./components/GamePage";
import LobbyPage from "./components/LobbyPage";
import NotificationControls from "./components/NotificationControls";
import OccasionPage from "./components/OccasionPage";
import SummaryPage from "./components/SummaryPage";
import { useGameSession } from "./hooks/useGameSession";
import { useLobbyPreferences } from "./hooks/useLobbyPreferences";
import { useNotificationFeedback } from "./hooks/useNotificationFeedback";
import { useOccasionTheme } from "./hooks/useOccasionTheme";
import { usePageLocation } from "./hooks/usePageLocation";
import { useRoomPreview } from "./hooks/useRoomPreview";
import { useScreenWakeLock } from "./hooks/useScreenWakeLock";
import { availableSizes } from "./shared/textPools";
import { getOccasion } from "./utils/occasion";

export default function App() {
  const preferences = useLobbyPreferences();
  const feedback = useNotificationFeedback();
  const session = useGameSession(
    preferences.setSize,
    preferences.adoptSettings,
    feedback.signal,
  );
  useScreenWakeLock(session.board !== null);
  const preview = useRoomPreview(
    preferences.roomId,
    session.connected && !session.board,
  );
  const choosingOccasion = !session.board && !preferences.confirmed;
  // An existing room dictates the settings; otherwise the local choice applies.
  const settings =
    session.board ?? preview.info?.settings ?? preferences.settings;
  const content = getOccasion(
    choosingOccasion ? preferences.occasion : settings.occasion,
  );
  useOccasionTheme(content.id);
  usePageLocation(
    session.board?.roomId,
    Boolean(session.summary),
    content.id,
    choosingOccasion,
  );

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (availableSizes(settings).length === 0) return;
    session.join({
      roomId: preferences.roomId,
      size: preview.info?.size ?? preferences.size,
      user: preferences.userName,
      occasion: settings.occasion,
      source: settings.source,
    });
  }

  return (
    <AppLayout connected={session.connected} content={content}>
      {!session.board ? (
        choosingOccasion ? (
          <OccasionPage
            occasion={preferences.occasion}
            source={preferences.source}
            userName={preferences.userName}
            onOccasionChange={preferences.setOccasion}
            onSourceChange={preferences.setSource}
            onUserNameChange={preferences.setUserName}
            onNext={preferences.confirm}
          />
        ) : (
          <LobbyPage
            preferences={preferences}
            preview={preview}
            settings={settings}
            connected={session.connected}
            joining={session.joining}
            resuming={session.resuming}
            onJoin={join}
          />
        )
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
