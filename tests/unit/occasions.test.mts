import assert from "node:assert/strict";
import test from "node:test";
import { OCCASION_IDS, TEXT_SOURCES } from "../../src/data/occasionIds.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { PRESET_TEXTS } from "../../src/data/presets/index.ts";
import customTexts from "../../src/data/texts.ts";
import { summaryMessage } from "../../src/shared/summaryMessage.ts";
import {
  availableSizes,
  isOccasionId,
  isTextSource,
  poolVersion,
  resolvePool,
} from "../../src/shared/textPools.ts";
import type { RoundSummary } from "../../src/types/bingo.ts";
import { getAvailableBoardSizes } from "../../src/utils/boardSize.ts";

const normalize = (text: string) =>
  text.normalize("NFKC").trim().toLocaleLowerCase("pl-PL");

test("the catalog has exactly the five supported occasions and all sources", () => {
  assert.deepEqual(
    [...OCCASION_IDS],
    ["christmas", "easter", "summer", "wedding", "new-year"],
  );
  // TODO(marta): Restore this assertion after removing the temporary source.
  assert.deepEqual([...TEXT_SOURCES], ["preset", "custom", "marta"]);
  assert.deepEqual(Object.keys(OCCASIONS).sort(), [...OCCASION_IDS].sort());
  assert.deepEqual(Object.keys(PRESET_TEXTS).sort(), [...OCCASION_IDS].sort());
  for (const id of OCCASION_IDS) assert.equal(OCCASIONS[id].id, id);
  assert.equal(isOccasionId("easter"), true);
  assert.equal(isOccasionId("birthday"), false);
  assert.equal(isTextSource("custom"), true);
  assert.equal(isTextSource("shared"), false);
});

test("each preset pool has at least 30 clean, unique, short texts", () => {
  for (const id of OCCASION_IDS) {
    const pool = PRESET_TEXTS[id];
    assert.ok(pool.length >= 30, `${id} has ${pool.length} texts`);
    for (const text of pool) {
      assert.equal(text, text.trim(), `${id}: "${text}" has outer spaces`);
      assert.ok(text.length > 0, `${id}: empty text`);
      assert.ok(text.length <= 48, `${id}: "${text}" is too long for a tile`);
    }
    assert.equal(
      new Set(pool.map(normalize)).size,
      pool.length,
      `${id} has duplicates after normalization`,
    );
  }
});

test("presets of different occasions do not mix", () => {
  const owner = new Map<string, string>();
  for (const id of OCCASION_IDS) {
    for (const text of PRESET_TEXTS[id]) {
      const key = normalize(text);
      assert.equal(owner.get(key) ?? id, id, `"${text}" is in two presets`);
      owner.set(key, id);
    }
  }
});

test("presets support every board size and the custom pool stays the author's", () => {
  for (const id of OCCASION_IDS) {
    assert.deepEqual(
      availableSizes({ occasion: id, source: "preset" }),
      [3, 4, 5],
    );
    assert.equal(resolvePool({ occasion: id, source: "custom" }), customTexts);
  }
  assert.deepEqual(getAvailableBoardSizes(8), []);
  assert.deepEqual(getAvailableBoardSizes(9), [3]);
  assert.deepEqual(getAvailableBoardSizes(15), [3]);
  assert.deepEqual(getAvailableBoardSizes(16), [3, 4]);
  assert.deepEqual(getAvailableBoardSizes(24), [3, 4]);
  assert.deepEqual(getAvailableBoardSizes(25), [3, 4, 5]);
  assert.deepEqual(
    availableSizes({ occasion: "christmas", source: "custom" }),
    getAvailableBoardSizes(new Set(customTexts).size),
  );
});

test("pool versions are deterministic, per set identity and sensitive to content", () => {
  const versions = new Set<string>();
  for (const occasion of OCCASION_IDS) {
    for (const source of TEXT_SOURCES) {
      const version = poolVersion({ occasion, source });
      assert.equal(version, poolVersion({ occasion, source }));
      assert.match(version, /^[0-9a-f]{8}$/);
      versions.add(version);
    }
  }
  assert.equal(versions.size, OCCASION_IDS.length * TEXT_SOURCES.length);
});

test("every occasion has complete, themed content", () => {
  const christmasOnly =
    /choink|choinc|mikoł|wigili|kolęd|opłat|pierni|bombk|bożego narodzenia/i;
  for (const id of OCCASION_IDS) {
    const content = OCCASIONS[id];
    assert.equal(content.icons.tiles.length, 10, id);
    assert.equal(new Set(content.icons.tiles).size, 10, `${id} tiles repeat`);
    assert.equal(content.steps.length, 3, id);
    assert.equal(content.summaryMessages.group.length, 10, id);
    assert.equal(content.summaryMessages.singular.length, 10, id);
    assert.equal(new Set(content.summaryMessages.group).size, 10, id);
    assert.equal(new Set(content.summaryMessages.singular).size, 10, id);
    assert.ok(content.summaryMessages.solo.includes("solo"), id);
    assert.match(content.themeColor, /^#[0-9a-f]{6}$/);
    for (const text of [
      content.name,
      content.description,
      content.title,
      content.summaryPageTitle,
      content.tagline,
      content.connected,
      content.heroTitle,
      content.heroSubtitle,
      content.heroCopy,
      content.joinKicker,
      content.roomPlaceholder,
      content.boardTitle,
      content.footer,
      content.greeting("Ania"),
      ...content.steps.flatMap((step) => [step.icon, step.title, step.text]),
      ...Object.values(content.icons).flat(),
    ]) {
      assert.ok(text.length > 0, `${id} has an empty field`);
    }
    assert.ok(content.greeting("Ania").includes("Ania"), id);
    if (id === "christmas") continue;
    const visible = JSON.stringify({
      ...content,
      greeting: content.greeting("Ania"),
    });
    assert.doesNotMatch(visible, christmasOnly, `${id} mentions Christmas`);
    assert.ok(!visible.includes("🎄") && !visible.includes("🎅"), id);
    for (const text of PRESET_TEXTS[id]) {
      assert.doesNotMatch(text, christmasOnly, `${id} preset: ${text}`);
    }
  }
});

test("summaries use the occasion's own messages, stable per round", () => {
  const base: RoundSummary = {
    roomId: "room",
    roundId: "round-1",
    size: 3,
    occasion: "christmas",
    source: "preset",
    winner: { id: "w", user: "Ania" },
    players: [
      { id: "w", user: "Ania", markedCount: 3 },
      { id: "b", user: "Kuba", markedCount: 1 },
      { id: "c", user: "Ola", markedCount: 0 },
    ],
  };
  for (const occasion of OCCASION_IDS) {
    const { group, singular, solo } = OCCASIONS[occasion].summaryMessages;
    const summary = { ...base, occasion };
    const message = summaryMessage(summary);
    assert.equal(message, summaryMessage(summary));
    assert.ok(message.startsWith("Kuba i Ola "), message);
    assert.ok(
      group.some((text) => message.endsWith(text)),
      occasion,
    );
    const pair = summaryMessage({
      ...summary,
      players: base.players.slice(0, 2),
    });
    assert.ok(
      singular.some((text) => pair.endsWith(text)),
      occasion,
    );
    assert.equal(
      summaryMessage({ ...summary, players: base.players.slice(0, 1) }),
      solo,
    );
    const variants = new Set(
      Array.from({ length: 200 }, (_, i) =>
        summaryMessage({ ...summary, roundId: `round-${i}` }),
      ),
    );
    assert.equal(variants.size, 10, occasion);
  }
});
