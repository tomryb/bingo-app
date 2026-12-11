import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { OCCASION_IDS } from "../../src/data/occasionIds.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

const HEX_TOKENS = [
  "page-bg",
  "bg-start",
  "bg-mid",
  "bg-end",
  "page-text",
  "muted",
  "accent",
  "focus",
  "surface",
  "ink",
  "ink-muted",
  "field-bg",
  "field-border",
  "kicker",
  "error",
  "primary",
  "primary-hover",
  "primary-border",
  "primary-shadow",
  "primary-text",
  "pressed-bg",
  "pressed-border",
  "pressed-ink",
  "tile-bg-start",
  "tile-bg-end",
  "tile-border",
  "tile-shadow",
  "tile-ink",
  "selected-bg-start",
  "selected-bg-end",
  "selected-border",
  "selected-shadow",
  "selected-ink",
  "win-bg-start",
  "win-bg-end",
  "win-border",
  "win-shadow",
  "win-ink",
  "stripe-a",
  "stripe-b",
  "status-ok",
  "status-wait",
];

// [foreground, backgrounds, minimum ratio] following WCAG AA for text.
const PAIRS: [string, string[], number][] = [
  ["page-text", ["page-bg", "bg-start", "bg-mid", "bg-end"], 4.5],
  ["muted", ["page-bg", "bg-start", "bg-mid", "bg-end"], 4.5],
  ["accent", ["page-bg", "bg-start", "bg-mid", "bg-end"], 4.5],
  ["ink", ["surface", "field-bg"], 4.5],
  ["ink-muted", ["surface", "field-bg"], 4.5],
  ["kicker", ["surface", "field-bg"], 4.5],
  ["error", ["surface", "field-bg"], 4.5],
  ["primary-text", ["primary", "primary-hover"], 4.5],
  ["pressed-ink", ["pressed-bg"], 4.5],
  ["tile-ink", ["tile-bg-start", "tile-bg-end"], 4.5],
  ["selected-ink", ["selected-bg-start", "selected-bg-end"], 4.5],
  ["win-ink", ["win-bg-start", "win-bg-end"], 4.5],
  // Non-text indicators need 3:1.
  ["focus", ["page-bg", "bg-start", "bg-mid", "bg-end"], 3],
];

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function tokens(id: string) {
  const css = read(`src/styles/themes/${id}.css`);
  const found = new Map<string, string>();
  for (const [, name, value] of css.matchAll(
    /--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g,
  )) {
    found.set(name, value.toLowerCase());
  }
  return found;
}

test("each occasion has a theme file that is loaded and scoped to it", () => {
  const index = read("src/index.css");
  for (const id of OCCASION_IDS) {
    assert.ok(index.includes(`themes/${id}.css`), `${id} is not imported`);
    const css = read(`src/styles/themes/${id}.css`);
    assert.ok(css.includes(`[data-occasion="${id}"]`), `${id} is not scoped`);
  }
});

test("every theme defines the full token contract in hex", () => {
  for (const id of OCCASION_IDS) {
    const found = tokens(id);
    for (const token of HEX_TOKENS) {
      assert.ok(found.has(token), `${id} misses --${token}`);
    }
  }
});

test("theme colours meet WCAG AA contrast and match the browser bar colour", () => {
  for (const id of OCCASION_IDS) {
    const found = tokens(id);
    assert.equal(found.get("page-bg"), OCCASIONS[id].themeColor, id);
    for (const [foreground, backgrounds, minimum] of PAIRS) {
      for (const background of backgrounds) {
        const fg = found.get(foreground);
        const bg = found.get(background);
        assert.ok(fg && bg, `${id}: --${foreground}/--${background} missing`);
        const ratio = contrast(fg, bg);
        assert.ok(
          ratio >= minimum,
          `${id}: --${foreground} on --${background} is ${ratio.toFixed(2)}:1 (< ${minimum})`,
        );
      }
    }
  }
});

test("themes are visually distinct", () => {
  const signatures = OCCASION_IDS.map((id) => {
    const found = tokens(id);
    return ["page-bg", "accent", "primary", "surface"]
      .map((token) => found.get(token))
      .join("/");
  });
  assert.equal(new Set(signatures).size, OCCASION_IDS.length);
});

test("component styles use tokens instead of hard-coded colours", () => {
  const files = readdirSync(new URL("src/styles/", root)).filter((name) =>
    name.endsWith(".css"),
  );
  assert.ok(files.length > 0);
  for (const file of files) {
    const css = read(`src/styles/${file}`).replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(
      css,
      /#[0-9a-fA-F]{3,8}\b/,
      `${file} contains a hard-coded colour`,
    );
  }
});

test("one bingo-board favicon is shared by every occasion", () => {
  const svg = read("public/favicon.svg");
  assert.match(svg, /^<svg[^>]+viewBox="0 0 64 64"/);
  assert.ok(svg.includes("<title>Bingo</title>"));
  const html = read("index.html");
  assert.equal(
    /rel="icon"[^>]*href="\/([^"]+)"/.exec(html)?.[1],
    "favicon.svg",
  );
  // Occasion-specific icons were dropped so the tab icon stays recognisable.
  assert.deepEqual(
    readdirSync(new URL("public/", root)).filter((name) =>
      name.startsWith("favicon"),
    ),
    ["favicon.svg"],
  );
});
