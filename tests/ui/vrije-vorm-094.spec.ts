// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap D (MT56): de bediening van H27.27. Elke nieuwe keuze:
// kiezen, de uitkomst in 3D (een blok) of in Opbouw, en Ongedaan maken. Schermbeelden van de draaiende app in
// docs/0.9.4/png/studio/.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null };
const MAP = "test-results/docs/0.9.4/png/studio";

test.use({ deviceScaleFactor: 2 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);

async function foto(page: Page, naam: string) {
  await page.mouse.move(700, 1300 / 2);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}

/** Een knoop van Opbouw kiezen (de cel; Eigenschappen toont haar groepen). */
async function kies(page: Page, soort: string, pad: string) {
  if (!(await page.locator("[data-opbouw]").count())) await toonVenster(page, "Opbouw");
  await page.locator(`[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`).first().click();
}

test("SPI1: Doos met luikjes → de klep van vak 1 → Acrylspiegel: een blok in 3D → dikte 1,5 → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await kies(page, "dek", "0.0.0");
  const dek = page.locator('section[data-eg="dek"]');
  const chip = dek.locator('[data-eg-acrylspiegel="acrylspiegel"]');
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  expect(await blok(page, "acrylspiegel.KL1a")).toBe(false);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "acrylspiegel.KL1a")).toBe(true);
  // SPI3: de dikte berekend (die van het karton) en vast te zetten
  const dikte = page.locator("#acrylspiegel-dikte-dek");
  await expect(dikte).toHaveValue("2");
  await dikte.fill("1,5");
  await dikte.blur();
  await expect(dikte).toHaveValue("1,5");
  await foto(page, "acrylspiegel");
  await ongedaan(page).click();
  await expect(dikte).toHaveValue("2");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "acrylspiegel.KL1a")).toBe(false);
});

test("SPI1, V369: een klep met venster: de chip Acrylspiegel is grijs met de reden", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await kies(page, "dek", "0.0.0");
  const dek = page.locator('section[data-eg="dek"]');
  await dek.locator('[data-eg-venster="venster"]').click();
  const chip = dek.locator('[data-eg-acrylspiegel="acrylspiegel"]');
  await expect(chip).toHaveAttribute("aria-disabled", "true");
  await expect(chip).toHaveAttribute("data-tip", /venster/i);
});

test("BE1–BE3: Lege basisdoos → Plateau (Z) → klik in de cel → door, 2 lagen → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
  const midden = await doek(page).evaluate((h) => (h as Doek & { puntOpScherm: (p: [number, number, number]) => { x: number; y: number } }).puntOpScherm([0, 5, 0]));
  // het gereedschap Plateau (Z) staat in de werkbalk (vrij, W16); een klik in de cel zet het plateau erin
  const knop = gereedschap(page).locator('[data-gereedschap="plateau"]');
  await expect(knop).toBeVisible();
  await page.keyboard.press("z");
  await expect(knop).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(midden.x, midden.y);
  await page.mouse.click(midden.x, midden.y);
  await expect(page.locator('[data-opbouw="plateau"]')).toHaveCount(1);
  await expect.poll(() => blok(page, "plateau.laag3")).toBe(true);
  // de optiezone: bed · door en de lagen
  await expect(page.locator('[data-plateau-type="bed"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await kies(page, "plateau", "0.0.0");
  const groep = page.locator('section[data-eg="plateau"]');
  await expect(page.locator("#plateau-steun")).toHaveValue("60");
  await groep.locator('[data-eg-plateau-type="door"]').click();
  await expect(groep.locator('[data-eg-plateau-type="door"]')).toHaveAttribute("aria-pressed", "true");
  await groep.locator('[data-eg-plateau-lagen="2"]').click();
  await expect(groep.locator('[data-eg-plateau-lagen="2"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "plateau.laag3")).toBe(false);
  await foto(page, "plateau-door");
  await ongedaan(page).click();
  await expect(groep.locator('[data-eg-plateau-lagen="3"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "plateau.laag3")).toBe(true);
});

test("VV5, V414: Naaidoos → vak 2 → Gat in de wand voor (een cirkel Ø 20) → midden x → Opbouw → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await kies(page, "niveau", "0.1.0");
  const cel = page.locator('section[data-eg="cel"]');
  await cel.locator('[data-eg-gat-kant="voor"]').click();
  await expect(cel.locator('[data-eg-gat="0"]')).toBeVisible();
  await expect(page.locator('[data-opbouw="gat"][data-opbouw-pad="0.1.0"]')).toBeVisible();
  // de maat: 30 breed
  const l = page.locator("#gat-0-l");
  await l.fill("30");
  await l.blur();
  await expect(l).toHaveValue("30");
  await foto(page, "vrij-gat");
  await ongedaan(page).click();
  await expect(l).toHaveValue("20");
  await ongedaan(page).click();
  await expect(cel.locator('[data-eg-gat="0"]')).toHaveCount(0);
});

test("VM1: Naaidoos → vak 2 → het voorwerp Flesje → Maat van het voorwerp aan → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await kies(page, "niveau", "0.1.0");
  const cel = page.locator('section[data-eg="cel"]');
  const maat = cel.locator('[data-eg-voorwerp-maat="maat"]');
  await expect(maat).toHaveAttribute("aria-disabled", "true");
  await cel.getByTestId("eg-voorwerp").click();
  await page.getByRole("option", { name: /^Flesje/ }).click();
  await expect(maat).not.toHaveAttribute("aria-disabled", "true");
  await maat.click();
  await expect(maat).toHaveAttribute("aria-pressed", "true");
  await foto(page, "voorwerp-maat");
  await ongedaan(page).click();
  await expect(maat).toHaveAttribute("aria-pressed", "false");
});

// Bouwplan 0.9, MT55 (ronde 0.9.3, versie 0.9.4, stap F, V423): de kaart Doos met grijpgat, bed en acrylspiegel opent
// met het gat in het schot (SK1-v1), het bed van twee lagen en de acrylspiegel op het deksel; de kaart staat in het menu.
test("MT55, V423: de kaart Doos met grijpgat, bed en acrylspiegel: schot met gat, bed, acrylspiegel, de kaart in het menu", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "vrijeVorm");
  await expect.poll(() => blok(page, "SK1-v1")).toBe(true);
  await expect.poll(() => blok(page, "plateau.laag1")).toBe(true);
  await expect.poll(() => blok(page, "acrylspiegel.KA")).toBe(true);
  // het deksel open (de schuif), zodat het schot met het gat en het bed te zien zijn
  await openDicht(page);
  await page.locator("[data-open-dicht]").getByRole("slider", { name: "Alles", exact: true }).fill("1");
  await page.waitForTimeout(800);
  await foto(page, "kaart-vrijeVorm");

  await page.getByRole("button", { name: "Nieuw" }).first().click();
  const kaart = page.locator('[data-groep="modulair"] button[data-template="modulair"][data-preset="vrijeVorm"]');
  await expect(kaart).toContainText("Doos met grijpgat, bed en acrylspiegel");
  await kaart.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${MAP}/kaarten-094.png` });
});
