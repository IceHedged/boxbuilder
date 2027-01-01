// H27, 27.35 FA37 (0.9.12): het scherm Sjablonen van het venster Opbouw. Eén weg voor elke schermtest die met een sjabloon
// begint: de knop, de kaart (op id: zij toont geen naam) en Openen. Het proefstuk van de trap is geen sjabloon: een test
// opent het als bestand, zoals een gebruiker een eigen ontwerp opent.
import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

export type SjabloonId = "doos6" | "doos2" | "uitneembaar" | "doos4" | "doos5" | "doos1";

export const sjabloonKnop = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-sjablonen]");
export const sjabloonScherm = (page: Page) => page.locator("[data-sjablonen]").getByRole("dialog");
export const sjabloonKaart = (page: Page, id: SjabloonId) => sjabloonScherm(page).locator(`[data-kaart="${id}"]`);

/** Het scherm Sjablonen openen. */
export async function openSjablonen(page: Page) {
  await sjabloonKnop(page).click();
  await expect(sjabloonScherm(page)).toBeVisible();
}

/** Een sjabloon openen: de kaart kiezen en Openen. */
export async function kiesSjabloon(page: Page, id: SjabloonId) {
  await openSjablonen(page);
  await sjabloonKaart(page, id).click();
  await sjabloonScherm(page).locator("button.primair").click();
  await expect(sjabloonScherm(page)).toHaveCount(0);
}

/** AT8: het proefstuk van de trap openen als bestand (Openen in de werkbalk); tests/vormen/zwenk/opbouw-sjablonen.test.ts bewaakt het bestand. */
export async function openProefstuk(page: Page) {
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "proefstuk.boxbuilder", mimeType: "application/json", buffer: readFileSync("tests/ui/helpers/proefstuk-trap.boxbuilder") });
  await expect(page.locator("#Li")).toHaveValue("240");
  await expect(page.locator("[data-opbouw-venster] [data-ob-romp]")).toHaveCount(3);
}
