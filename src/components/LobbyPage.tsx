import type { FormEvent } from "react";
import { BOARD_SIZE_LABELS, BOARD_SIZES } from "../data/boardSizes";
import { UI } from "../data/uiTexts";
import type { useLobbyPreferences } from "../hooks/useLobbyPreferences";
import type { useRoomPreview } from "../hooks/useRoomPreview";
import { MAX_PLAYER_NAME_LENGTH, MAX_ROOM_NAME_LENGTH } from "../shared/limits";
import { isReservedRoomName } from "../shared/roomNames";
import { availableSizes } from "../shared/textPools";
import type { RoomSettings } from "../types/occasion";
import { getOccasion, sourceLabel } from "../utils/occasion";
import OccasionScene from "./OccasionScene";

interface LobbyPageProps {
  preferences: ReturnType<typeof useLobbyPreferences>;
  preview: ReturnType<typeof useRoomPreview>;
  /** Settings in force: the existing room's or the local choice. */
  settings: RoomSettings;
  connected: boolean;
  joining: boolean;
  resuming: boolean;
  onJoin: (event: FormEvent<HTMLFormElement>) => void;
}

export default function LobbyPage({
  preferences,
  preview,
  settings,
  connected,
  joining,
  resuming,
  onJoin,
}: LobbyPageProps) {
  const { size, setSize, roomId, setRoomId, userName, setUserName } =
    preferences;
  const content = getOccasion(settings.occasion);
  const sizes = availableSizes(settings);
  const busy = joining || resuming;
  const normalizedRoomId = roomId.trim();
  const reservedRoom = isReservedRoomName(normalizedRoomId);
  const existingSize = preview.info?.size ?? null;
  const effectiveSize = existingSize ?? size;
  const roomStatus = !normalizedRoomId
    ? UI.enterRoom
    : !connected
      ? UI.awaitingConnection
      : preview.info
        ? existingSize
          ? UI.existingRoom(existingSize)
          : UI.newRoom
        : preview.failed
          ? UI.lookupFailed
          : UI.checkingRoom;

  return (
    <>
      <main className="landing">
        <section className="hero">
          <span className="eyebrow">{content.heroEyebrow}</span>
          <h1 tabIndex={-1}>
            {content.heroTitle}
            <br />
            {content.heroSubtitle} <em>{UI.bingo}</em>
          </h1>
          <p className="hero-copy">{content.heroCopy}</p>
          <OccasionScene scene={content.icons.scene} />
        </section>
        <form className="join-card" onSubmit={onJoin}>
          <span className="card-kicker">{content.joinKicker}</span>
          <h2>{UI.joinTitle}</h2>
          <p className="card-intro">{UI.joinIntro}</p>
          <div className="settings-summary">
            <p>
              <strong>{UI.occasionLabel}:</strong>{" "}
              <span>
                {UI.currentSettings(content.name, sourceLabel(settings.source))}
              </span>
            </p>
            <button
              type="button"
              className="secondary-button"
              disabled={busy || existingSize !== null}
              onClick={preferences.changeOccasion}
            >
              {UI.changeOccasion}
            </button>
            {existingSize !== null && (
              <p className="card-note">{UI.roomLocked}</p>
            )}
          </div>
          <label className="field">
            {UI.nameLabel}
            <input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder={UI.namePlaceholder}
              required
              maxLength={MAX_PLAYER_NAME_LENGTH}
              autoComplete="nickname"
              disabled={busy}
            />
          </label>
          <label className="field">
            {UI.roomLabel}
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onBlur={preview.lookupNow}
              placeholder={content.roomPlaceholder}
              required
              maxLength={MAX_ROOM_NAME_LENGTH}
              disabled={busy}
            />
          </label>
          <p className="size-label" id="size-label">
            {UI.sizeLabel}
          </p>
          <fieldset className="size-options" aria-labelledby="size-label">
            {BOARD_SIZES.map((s) => (
              <button
                className="size-option"
                type="button"
                key={s}
                disabled={busy || existingSize !== null || !sizes.includes(s)}
                aria-pressed={effectiveSize === s}
                onClick={() => setSize(s)}
              >
                <strong>
                  {s} × {s}
                </strong>
                <small>{BOARD_SIZE_LABELS[s]}</small>
              </button>
            ))}
          </fieldset>
          <p className="card-note" role="status">
            {resuming ? UI.resuming : roomStatus}
          </p>
          {!preview.info && preview.failed && (
            <button
              type="button"
              className="size-option"
              onClick={preview.retry}
            >
              {UI.retry}
            </button>
          )}
          <button
            className="primary-button"
            type="submit"
            disabled={
              !connected ||
              busy ||
              !normalizedRoomId ||
              !userName.trim() ||
              reservedRoom ||
              sizes.length === 0
            }
          >
            {busy
              ? UI.preparing
              : existingSize !== null
                ? UI.joinRoom
                : preview.info
                  ? UI.createRoom
                  : UI.createOrJoin}
          </button>
          {reservedRoom && <p className="form-error">{UI.roomNameReserved}</p>}
          {sizes.length === 0 && (
            <p className="form-error">{UI.insufficientTexts}</p>
          )}
          <p className="card-note">{UI.joinNote}</p>
        </form>
      </main>
      <section className="how-it-works" aria-label={UI.instructionsLabel}>
        {content.steps.map((step) => (
          <div className="how-step" key={step.title}>
            <span className="step-icon" aria-hidden="true">
              {step.icon}
            </span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
