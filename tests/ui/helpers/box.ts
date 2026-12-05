// Bouwplan 0.8.4, stap D: Boxbuilder opent in het hoofdmenu (HM1). De oudere UI-tests beginnen in de Studio met het
// standaardontwerp (Doosje met kraag): deze hulp gaat daarheen via de schermkeuze in rij 1 (RM1).
import { expect, type Page } from "@playwright/test";

export async function naarStudio(page: Page) {
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
}

/** Bouwplan 0.8.4, HM2: "Nieuw" gaat naar Hoofdmenu › Templates (via de schermkeuze in rij 1). */
export async function naarHoofdmenu(page: Page) {
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Hoofdmenu" }).click();
  await expect(page.locator("[data-kaart]").first()).toBeVisible();
}

/** Bouwplan 0.8.4: de Studio is open (vroeger: het venster Templatekeuze is dicht). */
export async function inStudio(page: Page) {
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
}

/** Bouwplan 0.8.4: een nieuw ontwerp van een template: via Nieuw naar Hoofdmenu › Templates, dubbelklik op de kaart. */
export async function nieuwOntwerp(page: Page, template: string, preset = "") {
  await page.getByRole("button", { name: "Nieuw" }).first().click();
  await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).dblclick();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
}

/** Bouwplan 0.8.4, 6.8: een venster van de Studio openen of sluiten via het menu Venster. */
export async function toonVenster(page: Page, naam: string) {
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Venster" }).click();
  await page.getByRole("menuitem", { name: new RegExp(`^${naam}`) }).click();
}

/** Een venster van de Studio openen als het nog dicht is. */
export async function zorgVoorVenster(page: Page, naam: string) {
  if (!(await page.getByRole("dialog", { name: naam, exact: true }).count())) await toonVenster(page, naam);
  await expect(page.getByRole("dialog", { name: naam, exact: true })).toBeVisible();
}

/** Bouwplan 0.8.4, 6.2: het venster Open en dicht (de schuiven van de oude 3D-weergave) openen. */
export async function openDicht(page: Page) {
  const v = page.locator("[data-open-dicht]");
  if (!(await v.count())) await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "Open en dicht" }).click();
  await expect(v).toBeVisible();
}
