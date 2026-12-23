import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { NOTIFICATION_UI } from "../../src/data/notificationFeedback.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { UI } from "../../src/data/uiTexts.ts";
import {
  MAX_PLAYER_NAME_LENGTH,
  MAX_ROOM_NAME_LENGTH,
} from "../../src/shared/limits.ts";
import { expectLayoutFits, openLobby } from "./helpers.mts";

for (const fontSize of [16, 32]) {
  test(`lobby, board and summary fit narrow screens with ${fontSize}px root text`, async ({
    page,
  }) => {
    await openLobby(page);
    await expect(page.getByLabel(UI.roomLabel, { exact: true })).toHaveValue(
      "",
    );
    await expect(
      page.getByLabel(UI.roomLabel, { exact: true }),
    ).toHaveAttribute("placeholder", OCCASIONS.christmas.roomPlaceholder);
    if (
      await page
        .getByRole("button", { name: NOTIFICATION_UI.vibrationOff })
        .isEnabled()
    ) {
      await expect(page.getByText(NOTIFICATION_UI.vibrationHint)).toBeVisible();
    }
    await expect(page.locator(".page-footer")).toHaveCSS(
      "padding-bottom",
      "80px",
    );
    await expect(page.getByLabel(UI.nameLabel)).toHaveAttribute(
      "maxlength",
      String(MAX_PLAYER_NAME_LENGTH),
    );
    await expect(
      page.getByLabel(UI.roomLabel, { exact: true }),
    ).toHaveAttribute("maxlength", String(MAX_ROOM_NAME_LENGTH));
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = `${size}px`;
    }, fontSize);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expectLayoutFits(page);
    }
    await page.getByRole("button", { name: "3 × 3" }).click();
    await page.getByLabel(UI.nameLabel).fill("Alex");
    await page
      .getByLabel(UI.roomLabel, { exact: true })
      .fill(`rwd-${randomUUID()}`);
    await page.locator("form button[type=submit]").click();
    const board = page.getByRole("region", { name: UI.boardLabel });
    await expect(board).toBeVisible();
    await expect(board.locator(".tile-text").first()).toHaveCSS(
      "font-size",
      `${(fontSize * 15) / 16}px`,
    );
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expectLayoutFits(page);
    }
    for (const index of [0, 1, 2]) {
      await board.getByRole("button").nth(index).click();
    }
    await expect(
      page.getByRole("heading", { name: UI.summaryTitle }),
    ).toBeVisible();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expectLayoutFits(page);
    }
  });
}
