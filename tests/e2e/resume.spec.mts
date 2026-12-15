import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { UI } from "../../src/data/uiTexts.ts";
import { openLobby, tiles } from "./helpers.mts";

// The connection is cut through the page's own socket (works in every engine)
// and reconnecting is paused, so the outage lasts as long as the test needs.
async function cutConnection(page: Page) {
  await page.evaluate(async () => {
    const url = "/src/socket.ts";
    const { socket }: typeof import("../../src/socket.ts") = await import(url);
    socket.io.reconnection(false);
    socket.io.engine.close();
  });
}

async function restoreConnection(page: Page) {
  await page.evaluate(async () => {
    const url = "/src/socket.ts";
    const { socket }: typeof import("../../src/socket.ts") = await import(url);
    socket.io.reconnection(true);
    socket.connect();
  });
}

test("a short connection loss keeps the seat, board and marks; others are warned", async ({
  browser,
  baseURL,
  page: first,
}) => {
  test.setTimeout(60000);
  const roomId = `resume-${randomUUID()}`;
  const secondContext = await browser.newContext({
    baseURL,
    viewport: first.viewportSize(),
  });
  const second = await secondContext.newPage();
  try {
    await openLobby(first);
    await first.getByRole("button", { name: "3 × 3" }).click();
    await first.getByLabel(UI.nameLabel).fill("Ania");
    await first.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await first.locator("form button[type=submit]").click();
    await expect(tiles(first)).toHaveCount(9);
    await second.goto(`/${encodeURIComponent(roomId)}`);
    await second.getByLabel(UI.nameLabel).fill("Kuba");
    await second.locator("form button[type=submit]").click();
    await expect(tiles(second)).toHaveCount(9);

    await tiles(first).nth(8).click();
    await expect(tiles(first).nth(8)).toHaveAttribute("aria-pressed", "true");
    const layout = await tiles(first).allTextContents();

    await cutConnection(first);
    await expect(first.locator(".offline-banner")).toContainText(
      UI.offlineBanner,
    );
    await expect(tiles(first).nth(0)).toBeDisabled();
    await expect(
      second.getByText(UI.playerOffline("Ania", 20), { exact: false }),
    ).toBeVisible();
    await expect(
      second.locator(".player-chip").filter({ hasText: UI.offlineSuffix }),
    ).toHaveCount(1);
    await expect(
      second.locator(".player-chip.is-offline .player-status"),
    ).toBeVisible();
    // The waiting player is warned a third of the grace period later.
    await expect(
      second.getByText(/Czekamy na Ania — zostało \d+ s\./),
    ).toBeVisible({ timeout: 15000 });

    await restoreConnection(first);
    await expect(first.locator(".offline-banner")).toHaveCount(0, {
      timeout: 20000,
    });
    expect(await tiles(first).allTextContents()).toEqual(layout);
    await expect(tiles(first).nth(8)).toHaveAttribute("aria-pressed", "true");
    await expect(first.locator(".board-count")).toHaveText("1 / 9");
    await expect(tiles(first).nth(0)).toBeEnabled();
    await expect(second.getByText(UI.playerResumed("Ania"))).toBeVisible();
    await expect(
      second.locator(".player-chip").filter({ hasText: UI.offlineSuffix }),
    ).toHaveCount(0);
    await expect(
      second.getByRole("heading", {
        name: `${OCCASIONS.christmas.playersTitle} (2)`,
      }),
    ).toBeVisible();

    // The resumed player acts normally and the others see it.
    const markedText = await tiles(first)
      .nth(0)
      .locator(".tile-text")
      .textContent();
    if (!markedText) throw new Error("Tile has no text");
    await tiles(first).nth(0).click();
    await expect(first.locator(".board-count")).toHaveText("2 / 9");
    await expect(
      second.getByRole("status").filter({ hasText: markedText }),
    ).toBeVisible();
  } finally {
    await secondContext.close();
  }
});

test("a session that no longer exists returns to the lobby with an explanation", async ({
  page,
}) => {
  await openLobby(page);
  await page.getByRole("button", { name: "3 × 3" }).click();
  await page.getByLabel(UI.nameLabel).fill("Ania");
  await page
    .getByLabel(UI.roomLabel, { exact: true })
    .fill(`expired-${randomUUID()}`);
  await page.locator("form button[type=submit]").click();
  await expect(tiles(page)).toHaveCount(9);
  await page.evaluate(async () => {
    const url = "/src/socket.ts";
    const { socket }: typeof import("../../src/socket.ts") = await import(url);
    // As if the server had restarted and no longer knew this player.
    socket.onAnyOutgoing((event: string, request: unknown) => {
      if (
        event === "resume-session" &&
        typeof request === "object" &&
        request &&
        "token" in request
      ) {
        request.token = "unknown";
      }
    });
    socket.io.engine.close();
  });
  await expect(page.getByText(UI.sessionExpired)).toBeVisible({
    timeout: 20000,
  });
  await expect(page.getByLabel(UI.nameLabel)).toBeVisible();
  await expect(page.locator("form button[type=submit]")).toBeEnabled();
});
