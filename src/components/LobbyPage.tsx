import type { FormEvent } from "react";
import { BOARD_SIZE_LABELS, BOARD_SIZES } from "../data/boardSizes";
import { ICONS } from "../data/icons";
import { STEPS } from "../data/instructions";
import { UI } from "../data/uiTexts";
import type { useLobbyPreferences } from "../hooks/useLobbyPreferences";
import type { useRoomPreview } from "../hooks/useRoomPreview";
import { MAX_PLAYER_NAME_LENGTH, MAX_ROOM_NAME_LENGTH } from "../shared/limits";
import { availableSizes } from "../shared/textPools";

interface LobbyPageProps {
  preferences: ReturnType<typeof useLobbyPreferences>;
  preview: ReturnType<typeof useRoomPreview>;
  connected: boolean;
  joining: boolean;
  resuming: boolean;
  onJoin: (event: FormEvent<HTMLFormElement>) => void;
}

export default function LobbyPage({
  preferences,
  preview,
  connected,
  joining,
  resuming,
  onJoin,
}: LobbyPageProps) {
  const {
    size,
    sizes,
    source,
    setSource,
    setSize,
    roomId,
    setRoomId,
    userName,
    setUserName,
  } = preferences;
  const effectiveSizes = preview.info?.source
    ? availableSizes(preview.info.source)
    : preview.info?.size !== null && preview.info
      ? availableSizes("custom")
      : sizes;
  const normalizedRoomId = roomId.trim();
  const existingSize = preview.info?.size ?? null;
  const effectiveSource =
    existingSize !== null ? (preview.info?.source ?? "custom") : source;
  const busy = joining || resuming;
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
          <span className="eyebrow">{UI.heroEyebrow}</span>
          <h1 tabIndex={-1}>
            {UI.heroTitle}
            <br />
            {UI.heroSubtitle} <em>{UI.bingo}</em>
          </h1>
          <p className="hero-copy">{UI.heroCopy}</p>
          <div className="festive-scene" aria-hidden="true">
            <span className="scene-gift">{ICONS.gift}</span>
            <span className="scene-tree">{ICONS.tree}</span>
            <span className="scene-gift">{ICONS.gift}</span>
            <span className="scene-star">{ICONS.sparkle}</span>
          </div>
        </section>
        <form className="join-card" onSubmit={onJoin}>
          <span className="card-kicker">{UI.joinKicker}</span>
          <h2>{UI.joinTitle}</h2>
          <p className="card-intro">{UI.joinIntro}</p>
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
          <p className="size-label" id="source-label">
            {UI.sourceLabel}
          </p>
          <fieldset
            className="size-options source-options"
            aria-labelledby="source-label"
          >
            <button
              className="size-option"
              type="button"
              disabled={busy || existingSize !== null}
              aria-pressed={effectiveSource === "custom"}
              onClick={() => setSource("custom")}
            >
              <strong>{UI.sourceCustom}</strong>
            </button>
            {/* TODO: Remove this temporary Marta option after the one-off game. */}
            <button
              className="size-option"
              type="button"
              disabled={
                busy ||
                existingSize !== null ||
                availableSizes("marta").length === 0
              }
              aria-pressed={effectiveSource === "marta"}
              onClick={() => setSource("marta")}
            >
              <strong>{UI.sourceMarta}</strong>
            </button>
          </fieldset>
          {existingSize !== null && (
            <p className="card-note">{UI.sourceLocked}</p>
          )}
          <label className="field">
            {UI.roomLabel}
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onBlur={preview.lookupNow}
              placeholder={UI.roomPlaceholder}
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
                disabled={
                  busy || existingSize !== null || !effectiveSizes.includes(s)
                }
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
              effectiveSizes.length === 0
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
          {effectiveSizes.length === 0 && (
            <p className="form-error">{UI.insufficientTexts}</p>
          )}
          <p className="card-note">{UI.joinNote}</p>
        </form>
      </main>
      <section className="how-it-works" aria-label={UI.instructionsLabel}>
        {STEPS.map((step) => (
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
