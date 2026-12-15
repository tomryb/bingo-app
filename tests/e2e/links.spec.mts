import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { OCCASION_IDS } from "../../src/data/occasionIds.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { UI } from "../../src/data/uiTexts.ts";
import { tiles } from "./helpers.mts";

const occasionSelect = (page: Page) =>
  page.getByLabel(UI.occasionLabel, { exact: true });

test("a link with the occasion opens the lobby in that occasion, skipping the chooser", async ({
  page,
}) => {
  const roomId = `link-${randomUUID()}`;
  await page.goto(`/easter/${encodeURIComponent(roomId)}`);
  await expect(page.locator("html")).toHaveAttribute("data-occasion", "easter");
  await expect(page.locator(".settings-summary")).toContainText(
    UI.currentSettings(OCCASIONS.easter.name, UI.sourcePreset),
  );
  await expect(page.getByLabel(UI.roomLabel, { exact: true })).toHaveValue(
    roomId,
  );
  await expect(occasionSelect(page)).toHaveCount(0);
  await expect(page).toHaveTitle(OCCASIONS.easter.title);
  // The address is rewritten to the plain lobby, as before.
  await expect(page).toHaveURL((url) => url.pathname === "/");

  // Changing the occasion is still possible while the room does not exist.
  await page.getByRole("button", { name: UI.changeOccasion }).click();
  await expect(occasionSelect(page)).toHaveValue("easter");
});

test("the game address names the occasion and the copied link keeps it", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copiedRoom = text;
        },
      },
    });
  });
  const roomId = `addr-${randomUUID()} ż`;
  const encoded = encodeURIComponent(roomId);
  await page.goto("/");
  await occasionSelect(page).selectOption("wedding");
  await page.getByRole("button", { name: UI.next }).click();
  await page.getByRole("button", { name: "3 × 3" }).click();
  await page.getByLabel(UI.nameLabel).fill("Ania");
  await page.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
  await page.locator("form button[type=submit]").click();
  await expect(tiles(page)).toHaveCount(9);
  await expect(page).toHaveURL((url) => url.pathname === `/wedding/${encoded}`);
  await page.getByRole("button", { name: UI.copyRoom }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-copied-room",
    new URL(`/wedding/${encoded}`, page.url()).toString(),
  );
  for (const index of [0, 1, 2]) await tiles(page).nth(index).click();
  await expect(
    page.getByRole("heading", { name: UI.summaryTitle }),
  ).toBeVisible();
  await expect(page).toHaveURL(
    (url) => url.pathname === `/wedding/${encoded}/podsumowanie`,
  );
});

test("the room decides: a link to another occasion ends up in the room's occasion", async ({
  browser,
  baseURL,
  page: first,
}) => {
  const roomId = `mismatch-${randomUUID()}`;
  const encoded = encodeURIComponent(roomId);
  const secondContext = await browser.newContext({ baseURL });
  try {
    await first.goto("/");
    await occasionSelect(first).selectOption("summer");
    await first.getByRole("button", { name: UI.next }).click();
    await first.getByRole("button", { name: "3 × 3" }).click();
    await first.getByLabel(UI.nameLabel).fill("Ania");
    await first.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await first.locator("form button[type=submit]").click();
    await expect(tiles(first)).toHaveCount(9);

    const second = await secondContext.newPage();
    await second.goto(`/new-year/${encoded}`);
    await expect(second.locator("html")).toHaveAttribute(
      "data-occasion",
      "summer",
    );
    await expect(second.getByText(UI.roomLocked)).toBeVisible();
    await second.getByLabel(UI.nameLabel).fill("Kuba");
    await second.locator("form button[type=submit]").click();
    await expect(tiles(second)).toHaveCount(9);
    await expect(second).toHaveURL(
      (url) => url.pathname === `/summer/${encoded}`,
    );
  } finally {
    await secondContext.close();
  }
});

test("the player name typed on the occasion screen follows the player across occasions and into the lobby", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel(UI.nameLabel).fill("Ania");
  for (const occasion of OCCASION_IDS) {
    await occasionSelect(page).selectOption(occasion);
    await expect(page.getByLabel(UI.nameLabel)).toHaveValue("Ania");
  }
  await occasionSelect(page).selectOption("summer");
  await page.getByRole("button", { name: UI.next }).click();
  await expect(page.getByLabel(UI.nameLabel)).toHaveValue("Ania");
  await page.getByLabel(UI.nameLabel).fill("Ania K.");
  await page.getByRole("button", { name: UI.changeOccasion }).click();
  await expect(page.getByLabel(UI.nameLabel)).toHaveValue("Ania K.");
  await occasionSelect(page).selectOption("easter");
  await page.getByRole("button", { name: UI.next }).click();
  await expect(page.getByLabel(UI.nameLabel)).toHaveValue("Ania K.");
});

test("an invalid stored occasion is discarded with a message, not replaced silently", async ({
  page,
}) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("bingo:occasion", "birthday");
    sessionStorage.setItem("bingo:source", "shared");
    sessionStorage.setItem("bingo:occasionConfirmed", "1");
  });
  await page.goto("/");
  await expect(page.getByText(UI.invalidPreferences)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: UI.occasionTitle, level: 1 }),
  ).toBeVisible();
  await expect(occasionSelect(page)).toHaveValue("christmas");
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("bingo:occasion")))
    .toBe("christmas");
});

test("a valid stored choice survives a reload and skips the chooser", async ({
  page,
}) => {
  await page.goto("/");
  await occasionSelect(page).selectOption("wedding");
  await page.getByRole("button", { name: UI.next }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-occasion",
    "wedding",
  );
  await expect(page.locator(".settings-summary")).toContainText(
    OCCASIONS.wedding.name,
  );
});

test("the room name reserved for summary addresses cannot be used", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: UI.next }).click();
  await page.getByLabel(UI.nameLabel).fill("Ania");
  const submit = page.locator("form button[type=submit]");
  for (const name of ["podsumowanie", "  Podsumowanie "]) {
    await page.getByLabel(UI.roomLabel, { exact: true }).fill(name);
    await expect(page.getByText(UI.roomNameReserved)).toBeVisible();
    await expect(submit).toBeDisabled();
  }
  await page.getByLabel(UI.roomLabel, { exact: true }).fill("podsumowanie-ani");
  await expect(page.getByText(UI.roomNameReserved)).toHaveCount(0);
  await expect(submit).toBeEnabled();
});
