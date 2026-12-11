import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { OCCASION_IDS } from "../../src/data/occasionIds.ts";
import { OCCASIONS } from "../../src/data/occasions/index.ts";
import { PRESET_TEXTS } from "../../src/data/presets/index.ts";
import customTexts from "../../src/data/texts.ts";
import { UI } from "../../src/data/uiTexts.ts";
import type { OccasionId } from "../../src/types/occasion.ts";
import { expectLayoutFits, tiles } from "./helpers.mts";

const select = (page: Page) =>
  page.getByLabel(UI.occasionLabel, { exact: true });

async function chooseOccasion(
  page: Page,
  occasion: OccasionId,
  source: "preset" | "custom" = "preset",
) {
  await page.goto("/");
  await select(page).selectOption(occasion);
  await expect(page.locator("html")).toHaveAttribute("data-occasion", occasion);
  if (source === "custom") {
    await page
      .getByRole("button", { name: UI.sourceCustom, exact: true })
      .click();
  }
  await page.getByRole("button", { name: UI.next }).click();
}

async function newPlayer(page: Page, baseURL: string | undefined) {
  const context = await page
    .context()
    .browser()
    ?.newContext({
      baseURL,
      viewport: page.viewportSize(),
      isMobile: await page.evaluate(() => /Mobi/.test(navigator.userAgent)),
      hasTouch: await page.evaluate(() => navigator.maxTouchPoints > 0),
      userAgent: await page.evaluate(() => navigator.userAgent),
    });
  if (!context) throw new Error("Cannot open a second browser context");
  return { context, page: await context.newPage() };
}

test("the occasion screen previews every occasion and keeps the form when going back", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: UI.occasionTitle, level: 1 }),
  ).toBeVisible();
  await expect(select(page).locator("option")).toHaveText(
    OCCASION_IDS.map((id) => OCCASIONS[id].name),
  );
  await expect(select(page)).toHaveValue("christmas");
  await expect(
    page.getByRole("button", { name: UI.sourcePreset, exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(UI.occasionNote)).toBeVisible();

  for (const id of OCCASION_IDS) {
    await select(page).selectOption(id);
    await expect(page.locator("html")).toHaveAttribute("data-occasion", id);
    await expect(page).toHaveTitle(OCCASIONS[id].title);
    const preview = page.getByRole("region", { name: OCCASIONS[id].name });
    await expect(
      preview.getByRole("heading", { name: OCCASIONS[id].title }),
    ).toBeVisible();
    await expect(preview.getByText(OCCASIONS[id].description)).toBeVisible();
    for (const text of PRESET_TEXTS[id].slice(0, 5)) {
      await expect(preview.getByText(text, { exact: true })).toBeVisible();
    }
  }

  await page
    .getByRole("button", { name: UI.sourceCustom, exact: true })
    .click();
  const preview = page.getByRole("region", {
    name: OCCASIONS["new-year"].name,
  });
  await expect(
    preview.getByText(UI.customSamples(new Set(customTexts).size)),
  ).toBeVisible();
  await expect(
    preview.getByText(PRESET_TEXTS["new-year"][0], { exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: UI.sourcePreset, exact: true })
    .click();

  await select(page).selectOption("wedding");
  await page.getByRole("button", { name: UI.next }).click();
  await expect(page.locator(".settings-summary")).toContainText(
    UI.currentSettings(OCCASIONS.wedding.name, UI.sourcePreset),
  );
  await expect(page.locator("main h1")).toContainText(
    OCCASIONS.wedding.heroTitle,
  );
  await expect(page.locator(".brand strong")).toHaveText(
    OCCASIONS.wedding.title,
  );
  await page.getByLabel(UI.nameLabel).fill("Ania");
  await page.getByLabel(UI.roomLabel, { exact: true }).fill("wesele-ani");

  await page.getByRole("button", { name: UI.changeOccasion }).click();
  await expect(
    page.getByRole("heading", { name: UI.occasionTitle, level: 1 }),
  ).toBeFocused();
  await expect(select(page)).toHaveValue("wedding");
  await page.getByRole("button", { name: UI.next }).click();
  await expect(page.getByLabel(UI.nameLabel)).toHaveValue("Ania");
  await expect(page.getByLabel(UI.roomLabel, { exact: true })).toHaveValue(
    "wesele-ani",
  );
});

test("the occasion select works with the keyboard", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "touch devices use the native picker, not the keyboard");
  await page.goto("/");
  await select(page).focus();
  await expect(select(page)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("html")).toHaveAttribute(
    "data-occasion",
    OCCASION_IDS[1],
  );
});

for (const occasion of OCCASION_IDS) {
  test(`${occasion}: two players play a full round with the room's variant`, async ({
    page: first,
    baseURL,
  }) => {
    const content = OCCASIONS[occasion];
    const roomId = `occ-${occasion}-${randomUUID()}`;
    const roomPath = `/${encodeURIComponent(roomId)}`;
    const { context, page: second } = await newPlayer(first, baseURL);
    const errors: string[] = [];
    for (const page of [first, second]) {
      page.on("pageerror", (error) => errors.push(error.message));
    }
    try {
      await chooseOccasion(first, occasion);
      await first.getByRole("button", { name: "3 × 3" }).click();
      await first.getByLabel(UI.nameLabel).fill("Ania");
      await first.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
      await first
        .getByRole("button", { name: UI.createRoom, exact: true })
        .click();
      await expect(tiles(first)).toHaveCount(9);
      await expect(first).toHaveURL(
        (url) => url.pathname === `/${occasion}${roomPath}`,
      );
      await second.goto(roomPath);
      await expect(second.locator("html")).toHaveAttribute(
        "data-occasion",
        occasion,
      );
      await expect(second.locator(".settings-summary")).toContainText(
        UI.currentSettings(content.name, UI.sourcePreset),
      );
      await expect(second.getByText(UI.roomLocked)).toBeVisible();
      await expect(
        second.getByRole("button", { name: UI.changeOccasion }),
      ).toBeDisabled();
      await second.getByLabel(UI.nameLabel).fill("Kuba");
      await second
        .getByRole("button", { name: UI.joinRoom, exact: true })
        .click();
      await expect(tiles(second)).toHaveCount(9);

      for (const page of [first, second]) {
        await expect(page.locator("html")).toHaveAttribute(
          "data-occasion",
          occasion,
        );
        await expect(page).toHaveTitle(content.title);
        await expect(page.locator(".brand strong")).toHaveText(content.title);
        await expect(page.locator(".brand-icon")).toHaveText(
          content.icons.brand,
        );
        await expect(page.locator(".page-footer")).toHaveText(content.footer);
        await expect(
          page.getByRole("heading", { name: `${content.playersTitle} (2)` }),
        ).toBeVisible();
        await expect(page.locator(".board-heading h2")).toHaveText(
          content.boardTitle,
        );
        const texts = await tiles(page).locator(".tile-text").allTextContents();
        expect(
          texts.every((text) => PRESET_TEXTS[occasion].includes(text)),
        ).toBe(true);
        const icons = await tiles(page).locator(".tile-icon").allTextContents();
        expect(icons.every((icon) => content.icons.tiles.includes(icon))).toBe(
          true,
        );
        await expectLayoutFits(page);
      }

      for (const index of [0, 1, 2]) {
        await tiles(first).nth(index).click();
      }
      for (const page of [first, second]) {
        await expect(
          page.getByRole("heading", { name: UI.summaryTitle }),
        ).toBeVisible();
        await expect(page.locator(".summary-card .eyebrow")).toHaveText(
          content.summaryEyebrow,
        );
        await expect(page).toHaveTitle(content.summaryPageTitle);
        const message = await page
          .locator(".summary-card .board-hint")
          .first()
          .textContent();
        expect(
          [
            ...content.summaryMessages.group,
            ...content.summaryMessages.singular,
          ].some((text) => message?.endsWith(text)),
        ).toBe(true);
      }

      await first.getByRole("button", { name: UI.replay, exact: true }).click();
      await second
        .getByRole("button", { name: UI.replay, exact: true })
        .click();
      for (const page of [first, second]) {
        await expect(tiles(page)).toHaveCount(9);
        await expect(page.locator("html")).toHaveAttribute(
          "data-occasion",
          occasion,
        );
        const texts = await tiles(page).locator(".tile-text").allTextContents();
        expect(
          texts.every((text) => PRESET_TEXTS[occasion].includes(text)),
        ).toBe(true);
      }
      await second.getByRole("button", { name: UI.leave, exact: true }).click();
      await first.getByRole("button", { name: UI.leave, exact: true }).click();
      await expect(first.getByLabel(UI.nameLabel)).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("the author's own texts work with any occasion and are not replaced by presets", async ({
  page,
}) => {
  await chooseOccasion(page, "summer", "custom");
  await expect(page.locator(".settings-summary")).toContainText(
    UI.currentSettings(OCCASIONS.summer.name, UI.sourceCustom),
  );
  await page.getByRole("button", { name: "3 × 3" }).click();
  await page.getByLabel(UI.nameLabel).fill("Ania");
  await page
    .getByLabel(UI.roomLabel, { exact: true })
    .fill(`custom-${randomUUID()}`);
  await page.locator("form button[type=submit]").click();
  await expect(tiles(page)).toHaveCount(9);
  await expect(page.locator("html")).toHaveAttribute("data-occasion", "summer");
  const texts = await tiles(page).locator(".tile-text").allTextContents();
  expect(texts.every((text) => customTexts.includes(text))).toBe(true);
  expect(texts.some((text) => PRESET_TEXTS.summer.includes(text))).toBe(false);
});

test("a lobby follows a room created meanwhile: settings update live and cannot be changed", async ({
  page: first,
  baseURL,
}) => {
  const roomId = `live-${randomUUID()}`;
  const { context, page: second } = await newPlayer(first, baseURL);
  try {
    await chooseOccasion(second, "summer");
    await second.getByLabel(UI.nameLabel).fill("Kuba");
    await second.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await expect(second.getByText(UI.newRoom)).toBeVisible();

    await chooseOccasion(first, "wedding");
    await first.getByRole("button", { name: "3 × 3" }).click();
    await first.getByLabel(UI.nameLabel).fill("Ania");
    await first.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await first.locator("form button[type=submit]").click();
    await expect(tiles(first)).toHaveCount(9);

    await expect(second.locator("html")).toHaveAttribute(
      "data-occasion",
      "wedding",
    );
    await expect(second.locator(".settings-summary")).toContainText(
      OCCASIONS.wedding.name,
    );
    await expect(
      second.getByRole("button", { name: UI.changeOccasion }),
    ).toBeDisabled();
    await second.locator("form button[type=submit]").click();
    await expect(tiles(second)).toHaveCount(9);
    await expect(second.locator("html")).toHaveAttribute(
      "data-occasion",
      "wedding",
    );
  } finally {
    await context.close();
  }
});

test("a stale choice is adopted from the server and the player can retry", async ({
  page: first,
  baseURL,
}) => {
  const roomId = `stale-${randomUUID()}`;
  const { context, page: second } = await newPlayer(first, baseURL);
  try {
    await chooseOccasion(first, "easter");
    await first.getByRole("button", { name: "3 × 3" }).click();
    await first.getByLabel(UI.nameLabel).fill("Ania");
    await first.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await first.locator("form button[type=submit]").click();
    await expect(tiles(first)).toHaveCount(9);

    await chooseOccasion(second, "new-year");
    await second.getByLabel(UI.nameLabel).fill("Kuba");
    // Join before the preview can show the room: the lookup is delayed by the form.
    await second.evaluate(async () => {
      const url = "/src/socket.ts";
      const { socket }: typeof import("../../src/socket.ts") = await import(
        url
      );
      socket.emit = new Proxy(socket.emit, {
        apply(target, receiver, args: unknown[]) {
          if (args[0] === "watch-room") return receiver;
          return Reflect.apply(target, receiver, args);
        },
      });
    });
    await second.getByLabel(UI.roomLabel, { exact: true }).fill(roomId);
    await second.locator("form button[type=submit]").click();
    await expect(
      second.getByText(
        UI.roomSettingsChanged(OCCASIONS.easter.name, UI.sourcePreset),
        { exact: true },
      ),
    ).toBeVisible();
    await expect(second.locator("html")).toHaveAttribute(
      "data-occasion",
      "easter",
    );
    await second.locator("form button[type=submit]").click();
    await expect(tiles(second)).toHaveCount(9);
    await expect(second.locator("html")).toHaveAttribute(
      "data-occasion",
      "easter",
    );
  } finally {
    await context.close();
  }
});

for (const occasion of OCCASION_IDS) {
  test(`${occasion}: chooser and lobby fit every width with large text`, async ({
    page,
  }) => {
    await page.goto("/");
    await select(page).selectOption(occasion);
    for (const fontSize of [16, 32]) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}px`;
      }, fontSize);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectLayoutFits(page);
        // The select and its text stay at least 16px so iOS does not zoom.
        const selectFont = await select(page).evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).fontSize),
        );
        expect(selectFont).toBeGreaterThanOrEqual(16);
        const box = await select(page).boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
    }
    await page.getByRole("button", { name: UI.next }).click();
    for (const fontSize of [16, 32]) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}px`;
      }, fontSize);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectLayoutFits(page);
      }
    }
  });
}
