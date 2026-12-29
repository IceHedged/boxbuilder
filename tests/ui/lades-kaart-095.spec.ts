// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap F (MT55): de voorbeeldkaart Ladekastje met frontplaten. De kaart
// staat in het hoofdmenu (groep Modulair), opent in de Studio met de LK-groep (twee lades voor boven elkaar, de ladeplank
// en de bovenplaat, LK1, B10), de frontplaten met een knop (FP1, GP4) en het bakje in de bovenste lade (LR1).
// Schermbeeld: docs/0.9.5/png/studio/kaart.png (deviceScaleFactor 2).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";

const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null; blokMidden: (id: string) => [number, number, number] | null };
const MAP = "test-results/docs/0.9.5/png/studio";

test.use({ deviceScaleFactor: 2 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
const midden = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);

test("MT55: de kaart Ladekastje met frontplaten: in het menu; LK-groep, frontplaten met knop, bakje in de lade", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "ladekastje");
  await toonVenster(page, "Opbouw");
  // LK1, B10: twee lades boven elkaar, een ladeplank en een bovenplaat (LG1, 2×); geen tussenbodem of dek
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(2);
  await expect(page.locator('[data-opbouw="ladeplank"]')).toHaveCount(2);
  await expect(page.locator('[data-opbouw="dek"]')).toHaveCount(0);
  await expect.poll(() => blok(page, "LG1")).toBe(true);
  // FP1: elke lade een frontplaat (LF1, LF2) met een knop
  await expect(page.locator('[data-opbouw="frontplaat"]')).toHaveCount(2);
  await expect.poll(() => blok(page, "LF1")).toBe(true);
  await expect.poll(() => blok(page, "LF2")).toBe(true);
  // LR1: het bakje in vak 1 van de bovenste lade
  await expect(page.locator('[data-opbouw="bak"][data-opbouw-pad="0.0.1/0.0.0"]')).toHaveCount(1);

  // de bovenste lade open: de frontplaat schuift mee, de ladeplank staat vast; het bakje is te zien
  // (Opbouw weer dicht voor het schermbeeld)
  await toonVenster(page, "Opbouw");
  await openDicht(page);
  const lf = (await midden(page, "LF2"))!;
  const lg = (await midden(page, "LG1"))!;
  await page.locator('[data-beweging="0.0.1"]').fill("1");
  await expect.poll(async () => (await midden(page, "LF2"))![2] - lf[2]).toBeGreaterThan(30);
  expect(await midden(page, "LG1")).toEqual(lg);
  await page.mouse.move(700, 1300 / 2);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${MAP}/kaart.png` });

  // de kaart in het hoofdmenu, groep Modulair
  await page.getByRole("button", { name: "Nieuw" }).first().click();
  const kaart = page.locator('[data-groep="modulair"] button[data-template="modulair"][data-preset="ladekastje"]');
  await expect(kaart).toContainText("Ladekastje met frontplaten");
});
