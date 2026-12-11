import { expect, test } from "@playwright/test";
import { OCCASION_IDS } from "../../src/data/occasionIds.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { UI } from "../../src/data/uiTexts.ts";
import { tiles } from "../e2e/helpers.mts";

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 900 },
] as const;

// The tile texts are drawn at random, so the game view replaces them with a
// fixed text: layout, colours, icons and decorations are compared. The solo
// summary message is fixed per occasion.
for (const occasion of OCCASION_IDS) {
  for (const viewport of VIEWPORTS) {
    test(`${occasion} ${viewport.name}: chooser, lobby, game and summary`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      const prefix = `${occasion}-${viewport.name}`;
      await page.goto("/");
      await page
        .getByLabel(UI.occasionLabel, { exact: true })
        .selectOption(occasion);
      await expect(page).toHaveScreenshot(`${prefix}-1-chooser.png`, {
        fullPage: true,
      });

      await page.getByRole("button", { name: UI.next }).click();
      await page.getByRole("button", { name: "3 × 3" }).click();
      await page.getByLabel(UI.nameLabel).fill("Ania");
      await page
        .getByLabel(UI.roomLabel, { exact: true })
        .fill(`visual-${occasion}-${viewport.name}`);
      await expect(page.getByText(UI.newRoom)).toBeVisible();
      await expect(page).toHaveScreenshot(`${prefix}-2-lobby.png`, {
        fullPage: true,
      });

      await page.locator("form button[type=submit]").click();
      await expect(tiles(page)).toHaveCount(9);
      await tiles(page).nth(0).click();
      await expect(page.locator(".board-count")).toHaveText("1 / 9");
      await tiles(page).nth(1).click();
      await expect(page.locator(".board-count")).toHaveText("2 / 9");
      // Random tile texts would change line wrapping and page height.
      await page.evaluate(() => {
        for (const text of document.querySelectorAll(".tile-text"))
          text.textContent = "Przykładowe hasło";
      });
      await expect(page).toHaveScreenshot(`${prefix}-3-game.png`, {
        fullPage: true,
      });

      await tiles(page).nth(2).click();
      await expect(
        page.getByRole("heading", { name: UI.summaryTitle }),
      ).toBeVisible();
      await expect(page.locator(".board-hint").first()).toHaveText(
        OCCASIONS[occasion].summaryMessages.solo,
      );
      // The winner toast disappears on its own; wait so the picture is stable.
      await expect(page.getByText(/wygrywa — BINGO/)).toHaveCount(0, {
        timeout: 8000,
      });
      await expect(page).toHaveScreenshot(`${prefix}-4-summary.png`, {
        fullPage: true,
      });
    });
  }
}
