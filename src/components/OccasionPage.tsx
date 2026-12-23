import type { FormEvent } from "react";
import { OCCASION_IDS } from "../data/occasionIds";
import { UI } from "../data/uiTexts";
import { MAX_PLAYER_NAME_LENGTH } from "../shared/limits";
import { availableSizes, resolvePool } from "../shared/textPools";
import type { OccasionId, TextSource } from "../types/occasion";
import { getOccasion } from "../utils/occasion";
import OccasionScene from "./OccasionScene";

interface OccasionPageProps {
  occasion: OccasionId;
  source: TextSource;
  /** Kept in the preferences, so it follows the player across occasions. */
  userName: string;
  onOccasionChange: (occasion: OccasionId) => void;
  onSourceChange: (source: TextSource) => void;
  onUserNameChange: (userName: string) => void;
  onNext: () => void;
}

const SAMPLE_COUNT = 5;

export default function OccasionPage({
  occasion,
  source,
  userName,
  onOccasionChange,
  onSourceChange,
  onUserNameChange,
  onNext,
}: OccasionPageProps) {
  const content = getOccasion(occasion);
  const pool = resolvePool({ occasion, source });
  const customAvailable =
    availableSizes({ occasion, source: "custom" }).length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onNext();
  }

  return (
    <main className="landing occasion-page">
      <section className="hero">
        <span className="eyebrow">{content.heroEyebrow}</span>
        <h1 tabIndex={-1}>{UI.occasionTitle}</h1>
        <p className="hero-copy">{UI.occasionIntro}</p>
        <section
          className="occasion-preview"
          aria-live="polite"
          aria-label={content.name}
        >
          <OccasionScene scene={content.icons.scene} />
          <h2>{content.title}</h2>
          <p>{content.description}</p>
          <h3>{UI.samplesTitle}</h3>
          {source === "preset" ? (
            <ul className="sample-list">
              {pool.slice(0, SAMPLE_COUNT).map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          ) : (
            <p>{UI.customSamples(new Set(pool).size)}</p>
          )}
        </section>
      </section>
      <form className="join-card" onSubmit={submit}>
        <span className="card-kicker">{content.joinKicker}</span>
        <h2>{UI.occasionTitle}</h2>
        <label className="field">
          {UI.nameLabel}
          <input
            value={userName}
            onChange={(event) => onUserNameChange(event.target.value)}
            placeholder={UI.namePlaceholder}
            maxLength={MAX_PLAYER_NAME_LENGTH}
            autoComplete="nickname"
          />
        </label>
        <label className="field">
          <span id="occasion-label">{UI.occasionLabel}</span>
          <select
            aria-labelledby="occasion-label"
            value={occasion}
            onChange={(event) =>
              onOccasionChange(event.target.value as OccasionId)
            }
          >
            {OCCASION_IDS.map((id) => (
              <option key={id} value={id}>
                {getOccasion(id).name}
              </option>
            ))}
          </select>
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
            aria-pressed={source === "preset"}
            onClick={() => onSourceChange("preset")}
          >
            <strong>{UI.sourcePreset}</strong>
          </button>
          <button
            className="size-option"
            type="button"
            disabled={!customAvailable}
            aria-pressed={source === "custom"}
            onClick={() => onSourceChange("custom")}
          >
            <strong>{UI.sourceCustom}</strong>
          </button>
          {/* TODO(marta): Remove this temporary source button. */}
          <button
            className="size-option"
            type="button"
            aria-pressed={source === "marta"}
            onClick={() => onSourceChange("marta")}
          >
            <strong>{UI.sourceMarta}</strong>
          </button>
        </fieldset>
        <p className="card-note">{UI.sourceCustomNote}</p>
        <button className="primary-button" type="submit">
          {UI.next}
        </button>
        <p className="card-note">{UI.occasionNote}</p>
      </form>
    </main>
  );
}
