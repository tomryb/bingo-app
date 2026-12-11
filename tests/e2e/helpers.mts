import { expect, type Page } from "@playwright/test";
import { UI } from "../../src/data/uiTexts.ts";

// A fresh tab starts on the occasion screen; "Next" keeps the default
// (Christmas, ready-made texts) and opens the lobby.
export async function openLobby(page: Page, path = "/") {
  await page.goto(path);
  await page.getByRole("button", { name: UI.next }).click();
}

export function tiles(page: Page) {
  return page.getByRole("region", { name: UI.boardLabel }).getByRole("button");
}

// Nothing may overflow the viewport or be clipped inside its own box.
export async function expectLayoutFits(page: Page) {
  const overflow = await page
    .locator("main, .topbar, .notification-controls")
    .evaluateAll((regions) => {
      const viewport = document.documentElement.clientWidth;
      return regions.flatMap((region) =>
        [
          region,
          ...region.querySelectorAll(
            "button, input, select, h1, h2, h3, .bingo-grid, .player-chip, .sample-list li",
          ),
        ]
          .filter((element) => {
            const bounds = element.getBoundingClientRect();
            return (
              bounds.width > 0 &&
              (bounds.left < -1 ||
                bounds.right > viewport + 1 ||
                (element.tagName !== "INPUT" &&
                  element.tagName !== "SELECT" &&
                  element.scrollWidth > element.clientWidth + 1))
            );
          })
          .map((element) => `${element.tagName}.${element.className}`),
      );
    });
  expect(overflow).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}
