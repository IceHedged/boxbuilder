// Bouwplan 0.9, ronde 0.9.0, stap D (MT56): de nieuwe keuzes in het paneel Sluiting van de Magneetdoos:
// "Pen en lus" (H28.12, PN1, PN2) en het paar "Magneetfolie + magneetfolie" (H28.13, MF1, MF2). Per keuze: kiezen,
// de uitkomst in 3D, ongedaan maken. Schermbeelden in docs/0.9.0/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";
import { kiesUit } from "./helpers/keuzelijst";

type Info = { x: number; y: number; perMm: { x: number; y: number } } | null;
const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const info = (page: Page, id: string): Promise<Info> =>
  page.getByTestId("weergave3d").evaluate((el, id) => (el as HTMLElement & { sleepinfo: (id: string) => Info }).sleepinfo(id), id);
const paneel = (page: Page) => page.getByTestId("sluitingpaneel");
/** OM2: de knop Ongedaan maken (Ctrl+Z werkt niet met de focus in een invoerveld, SZ1). Een stap is vast na 400 ms rust. */
async function ongedaan(page: Page) {
  await page.waitForTimeout(500);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ }).click();
}
/** Wacht tot de handeling een eigen stap in de geschiedenis is (400 ms rust). */
const rust = (page: Page) => page.waitForTimeout(500);

// de schermbeelden zijn voor de gebruiker: scherp (deviceScaleFactor 2)
test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("PN1, PN2: Magneetdoos → Pen en lus: twee sluitingen op 44,9 en 159,1; pen 1 slepen; ongedaan maken = magneten terug", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "magneetdoos");
  const p = paneel(page);
  await expect(p.getByTestId("sluiting-soort-magneet")).toBeChecked();
  await expect(p.getByLabel("Hoogte")).toHaveCount(2);
  expect(await info(page, "pen1")).toBeNull();

  // PN1: de soort pen en lus: geen magneten, wel de plaatsen langs de voorwand (S3: 0,22 × 204)
  await p.getByTestId("sluiting-soort-pen").check();
  await expect(p.getByTestId("sluiting-plaatsen")).toContainText("44,9, 159,1");
  await expect(p.getByLabel("Hoogte")).toHaveCount(0);
  await expect.poll(async () => (await info(page, "pen1")) !== null).toBe(true);
  expect(await info(page, "pen2")).not.toBeNull();
  expect(await info(page, "pen3")).toBeNull();
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/pen-lus-magneetdoos.png" });
  await rust(page);

  // PN2 (SG3, SG4): pen 1 20 mm naar het midden: beide verschuiven (symmetrie), met een slotje
  const a = (await info(page, "pen1"))!;
  const b = (await info(page, "pen2"))!;
  const teken = Math.sign((b.x - a.x) * a.perMm.x + (b.y - a.y) * a.perMm.y);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + teken * 20 * a.perMm.x, a.y + teken * 20 * a.perMm.y, { steps: 8 });
  await page.mouse.up();
  await expect(p.getByTestId("sluiting-plaatsen")).toContainText("65, 139");
  await expect(p.getByTestId("sluiting-slot")).toBeVisible();

  // ongedaan maken: eerst het slepen, dan de soort.
  // OM1 (bouwplan 0.8.4): wijzigingen binnen 400 ms rust zijn één stap. Op een snelle machine is het slepen één stap; op de
  // trage machine van de CI kost een muisbeweging meer dan 400 ms en is het slepen een stap per beweging (run van
  // 21051c45: na één keer ongedaan maken stond de pen op 50 en op 60). De test telt daarom tot de 8 bewegingen (V285).
  await rust(page);
  let terug = 0;
  for (; terug < 8; terug++) {
    await ongedaan(page);
    const klaar = await expect(p.getByTestId("sluiting-plaatsen")).toContainText("44,9, 159,1", { timeout: 1500 }).then(() => true, () => false);
    if (klaar) break;
  }
  expect(terug, "het slepen is ten hoogste 8 stappen (één per muisbeweging)").toBeLessThan(8);
  await expect(p.getByTestId("sluiting-plaatsen")).toContainText("44,9, 159,1");
  await expect(p.getByTestId("sluiting-soort-pen")).toBeChecked();
  await ongedaan(page);
  await expect(p.getByTestId("sluiting-soort-magneet")).toBeChecked();
  await expect(p.getByLabel("Hoogte")).toHaveCount(2);
  await expect.poll(async () => await info(page, "pen1")).toBeNull();
});

test("MF1, MF2: Magneetdoos → paar Magneetfolie: twee stroken 176,5 × 10, tussenlaag 0,5; op het papier 0,1; ongedaan maken", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "magneetdoos");
  const p = paneel(page);
  const paar = p.getByTestId("sluiting-paar");
  await expect(paar).toHaveAttribute("data-waarde", "magneet");

  // MF1: folie + folie: één strook op de voorwand en één in de voorklep
  await kiesUit(paar, "Magneetfolie + magneetfolie");
  await expect(paar).toHaveAttribute("data-waarde", "folie");
  await expect(p.getByTestId("sluiting-strook")).toContainText("2 × 176,5 × 10");
  await expect(p.getByTestId("sluiting-folie-dikte")).toHaveValue("0.5");
  await expect(p.getByLabel("Hoogte")).toHaveCount(1);
  await expect(p.getByLabel("Hoogte")).toHaveValue("22.5");
  // MF2: papier van de bak 0,2 + binnenvel 0,2 + speling 0,1
  await expect(p.getByTestId("sluiting-tussenlaag")).toContainText("0,5");

  // MF1a: de kast is 2 × de dikte van de folie dieper (118,5 → 119,5); V258: de dikte is 0,3 … 1,5
  const status = page.locator("[data-studio-status]");
  await expect(status).toContainText("210,5 × 119,5 × 76,5");
  await rust(page);
  const dikte = p.getByTestId("sluiting-folie-dikte");
  await dikte.fill("0.8");
  await dikte.blur();
  await expect(status).toContainText("210,5 × 120 × 76,5");
  // V285: 0,8 is een eigen stap (rust), dan 9 → 1,5. Zonder de rust hing het van de machine af of de twee wijzigingen
  // één stap waren (OM1: 400 ms): op de CI (run van 0768feba) stond na één keer ongedaan maken 0,8 in het veld.
  await rust(page);
  await dikte.fill("9");
  await dikte.blur();
  await expect(dikte).toHaveValue("1.5");
  await ongedaan(page);
  await expect(dikte).toHaveValue("0.8");
  await ongedaan(page);
  await expect(dikte).toHaveValue("0.5");
  await expect(status).toContainText("210,5 × 119,5 × 76,5");
  await rust(page);

  // 3D: met het gereedschap Sluiting is de strook te zien en te slepen (MG12)
  await gereedschap(page).locator('[data-gereedschap="sluiting"]').click();
  await expect.poll(async () => (await info(page, "magneet1")) !== null).toBe(true);
  expect(await info(page, "magneet2")).toBeNull();
  await p.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/magneetfolie.png" });
  // de doos open: de strook op de voorwand en de strook in de voorklep zijn te zien
  await openDicht(page);
  await page.locator("[data-open-dicht] input[type=range]").first().fill("1");
  await expect(page.getByTestId("weergave3d")).toHaveAttribute("data-open", "1");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/magneetfolie-open.png" });
  await rust(page);

  // MF2: op het papier (zelfklevende folie): de tussenlaag is alleen de speling
  await p.getByTestId("sluiting-op-papier").check();
  await expect(p.getByTestId("sluiting-tussenlaag")).toContainText("0,1");
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/magneetfolie-op-papier.png" });

  // ongedaan maken: eerst "op het papier", dan het paar
  await ongedaan(page);
  await expect(p.getByTestId("sluiting-op-papier")).not.toBeChecked();
  await expect(p.getByTestId("sluiting-tussenlaag")).toContainText("0,5");
  await ongedaan(page);
  await expect(paar).toHaveAttribute("data-waarde", "magneet");
  await expect(p.getByLabel("Hoogte")).toHaveCount(2);
});

test("PN1, MG17: de modulaire doos met de basis Magneetdoos heeft dezelfde keuzes", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await page.locator('[data-basis="magneet"]').click();
  await expect(page.locator('[data-basis="magneet"]')).toHaveAttribute("aria-pressed", "true");
  const p = paneel(page);
  await expect(p.getByTestId("sluiting-soort-magneet")).toBeChecked();
  await rust(page);
  await p.getByTestId("sluiting-soort-pen").check();
  await expect(p.getByTestId("sluiting-plaatsen")).toBeVisible();
  await expect.poll(async () => (await info(page, "pen1")) !== null).toBe(true);
  await p.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/pen-lus-basis-magneet.png" });
  await ongedaan(page);
  await expect(p.getByTestId("sluiting-soort-magneet")).toBeChecked();
  await expect.poll(async () => await info(page, "pen1")).toBeNull();
});

// Bouwplan 0.9, MT55 (ronde 0.9.0, stap F): de twee nieuwe kaarten in de groep Modulair openen met hun sluiting.
test("MT55: de kaart Magneetdoos met pen en lus opent met pen en lus; de kaart Magneetdoos met magneetfolie met de stroken", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "magneetPen");
  const p = paneel(page);
  await expect(p.getByTestId("sluiting-soort-pen")).toBeChecked();
  await expect(p.getByTestId("sluiting-plaatsen")).toContainText("44,9, 159,1");
  await expect.poll(async () => (await info(page, "pen1")) !== null).toBe(true);
  expect(await info(page, "pen2")).not.toBeNull();
  // besluit 4 bij STOP 2: het gereedschap Sluiting is aan bij de basis Magneetdoos (was uit: "Dit ontwerp heeft geen sluiting")
  const sluit = gereedschap(page).locator('[data-gereedschap="sluiting"]');
  await expect(sluit).toBeEnabled();
  await expect(sluit).not.toHaveAttribute("aria-disabled", "true");
  await sluit.click();
  await expect(page.locator(".hulp")).toContainText("Sleep pen, lus of lusje langs de rand");
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/kaart-magneet-pen.png" });

  await nieuwOntwerp(page, "modulair", "magneetFolie");
  await expect(p.getByTestId("sluiting-soort-magneet")).toBeChecked();
  await expect(p.getByTestId("sluiting-paar")).toHaveAttribute("data-waarde", "folie");
  await expect(p.getByTestId("sluiting-strook")).toContainText("2 × 176,5 × 10");
  await expect(p.getByTestId("sluiting-tussenlaag")).toContainText("0,5");
  await expect(p.getByTestId("sluiting-plaatsen")).toHaveCount(0);
  await expect(sluit).toBeEnabled();
  await sluit.click();
  await expect(page.locator(".hulp")).toContainText("Sleep de strook folie");
  await expect.poll(async () => (await info(page, "magneet1")) !== null).toBe(true);
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/kaart-magneet-folie.png" });

  // het hoofdmenu: de twee kaarten staan in de groep Modulair, met hun naam
  await page.getByRole("button", { name: "Nieuw" }).first().click();
  const groep = page.locator('[data-groep="modulair"]');
  await expect(groep.locator('button[data-template="modulair"][data-preset="magneetPen"]')).toContainText("Magneetdoos met pen en lus");
  await expect(groep.locator('button[data-template="modulair"][data-preset="magneetFolie"]')).toContainText("Magneetdoos met magneetfolie");
  await groep.locator('button[data-template="modulair"][data-preset="magneetFolie"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/docs/0.9.0/png/studio/kaarten-090.png" });
});
