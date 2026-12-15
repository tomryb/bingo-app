import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config.mts";

// Screenshot comparison of every theme. Baselines are platform specific
// (Playwright adds the OS to the file name), so they are approved on purpose
// with `npm run test:visual:update` and are not part of `npm run test:e2e`.
export default defineConfig({
  ...base,
  testDir: "./tests/visual",
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.01,
    },
  },
});
