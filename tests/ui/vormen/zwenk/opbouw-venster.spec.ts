// H27, 27.35 BD1, BD3, BD6, BD7, OB6, OB8, OM2, KA1, FA9 (0.9.12, fase E, de nakijkronde): het venster Opbouw op een klein
// scherm (1280 × 720) en op 1920 × 1080: de snelle keuzes en "+ Romp" boven, de doelen van het slepen in beeld, de
// afspeelknop bij veel schuiven te bereiken; de vraag vóór het wisselen van ladevak en ladekast; de naam van Ongedaan maken.
// Met FOTO_MAP=<map> maakt de test een schermbeeld van doos 5 per maat.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const venster = (page: Page) => page.locator("[data-opbouw-venster]");
const bediening = (page: Page) => venster(page).locator("[data-ob-bediening]");
const snel = (page: Page, id: string) => bediening(page).locator(`[data-ob-snel="${id}"]`);
const rompVan = (page: Page, naam: string) => bediening(page).locator(`[data-ob-romp="${naam}"]`);
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });
/** Ligt het midden van dit element vrij op het scherm (niet onder de statusbalk en niet buiten het venster)? */
const teRaken = (x: Locator) =>
  x.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });

test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 15_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
  await expect(bediening(page)).toBeVisible();
});

for (const [breed, hoog] of [[1280, 720], [1920, 1080]] as const)
  test(`BD6, BD7 op ${breed} × ${hoog}: doos 5: de snelle keuzes en + Romp staan in beeld; de afspeelknop is te bereiken`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: breed, height: hoog });
    await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 5/);
    await expect(rompVan(page, "r5")).toHaveCount(1);
    for (const x of [snel(page, "middenbak"), snel(page, "ladekast"), bediening(page).locator("[data-ob-nieuw]")]) await expect.poll(() => teRaken(x)).toBe(true);
    if (process.env.FOTO_MAP) {
      await page.mouse.move(breed - 500, 60);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-opbouw-doos5-${hoog}.png` });
    }
    await openDicht(page);
    const knop = page.locator("[data-open-dicht]").getByRole("button");
    await knop.scrollIntoViewIfNeeded();
    expect(await teRaken(knop)).toBe(true);
    if (process.env.FOTO_MAP) await page.screenshot({ path: `${process.env.FOTO_MAP}/bd4/schuiven-${hoog}.png` });
  });

test("BD3, BD1: doos 4: bij het slepen staan de doelen in beeld; een plaats waar de romp niet past, is grijs", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 4/);
  await rompVan(page, "zwenkLinks").locator("[data-ob-sleep]").scrollIntoViewIfNeeded();
  await rompVan(page, "r2").locator("[data-ob-sleep]").hover();
  await page.mouse.down();
  await page.mouse.move(700, 400, { steps: 5 });
  const doel = (ouder: string, zone: string) => bediening(page).locator(`[data-ob-sleep-ouder="${ouder}"][data-ob-sleep-zone="${zone}"]`);
  await expect(doel("r1", "links")).toHaveClass(/grijs/);
  await expect(doel("r1", "links")).toHaveAttribute("data-tip", /Armen van 14 mm breed passen niet op deze bak.*\. Kies smallere armen/);
  await expect(doel("r1", "links")).toHaveAttribute("aria-disabled", "true");
  expect(await teRaken(doel("r1", "links"))).toBe(true);
  expect(await teRaken(doel("r1", "rechts"))).toBe(true);
  if (process.env.FOTO_MAP) await page.screenshot({ path: `${process.env.FOTO_MAP}/bd4/slepen.png` });
  await page.mouse.up();
});

test("OB6, OB8: een ladevak naar een ladekast: geen vraag zolang er niets vervalt; met een eigen hoogte vraagt de app eerst", async ({ page }) => {
  test.setTimeout(120_000);
  await snel(page, "ladevak").click();
  await snel(page, "ladekast").click();
  await expect(snel(page, "ladekast")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#ob-onder-Hi").fill("150");
  await page.locator("#ob-onder-Hi").press("Tab");
  const vraag = bediening(page).locator("[data-ob-wissel]");
  await snel(page, "ladevak").click();
  await expect(vraag).toContainText("De ladekast vervangen door een ladevak?");
  await expect(vraag).toContainText("Dit vervalt: de gekozen hoogte, de lades met hun grepen en wat erin zit.");
  await vraag.locator("[data-ob-wissel-nee]").click();
  await expect(vraag).toHaveCount(0);
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("150");
  // ook met de knoppen bij de eigenschappen van de romp eronder
  await bediening(page).locator('[data-ob-onder="ladevak"]').click();
  await vraag.locator("[data-ob-wissel-ja]").click();
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("42");
  await expect(vraag).toHaveCount(0);
});

test("BD6, BD8, OB3: met 4 lagen noemt Zet eronder wat helpt: de bovenste laag weghalen", async ({ page }) => {
  test.setTimeout(120_000);
  await page.locator("#Li").fill("360");
  await page.locator("#Li").press("Tab");
  for (const n of [4, 6, 8]) {
    await snel(page, "laagErbij").click();
    await expect(bediening(page).locator("[data-ob-romp]")).toHaveCount(n);
    // BD6: de knoppen blijven in beeld: nog een keer kiezen zonder te schuiven
    expect(await teRaken(snel(page, "laagErbij"))).toBe(true);
  }
  for (const id of ["ladevak", "ladekast", "laagErbij"]) await expect(snel(page, id)).toHaveAttribute("data-tip", "De opbouw is ten hoogste 4 lagen diep. Haal eerst de bovenste laag weg.");
});

test("OM2, FA10: na een voorbeeld noemt Ongedaan maken het voorbeeld; een maat daarna heet weer naar de maat", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 4/);
  await expect(ongedaan(page)).toHaveAttribute("aria-label", /^Ongedaan maken: Voorbeeld: .*doos 4/i);
  await page.locator("#Li").fill("330");
  await page.locator("#Li").press("Tab");
  await expect(ongedaan(page)).toHaveAttribute("aria-label", /^Ongedaan maken: lengte 330/i);
  // ZO1: de bakken volgen de nieuwe lengte meteen
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  await expect(page.locator("#ob-Li")).toHaveValue("131,5");
  await ongedaan(page).click();
  await expect(page.locator("#ob-Li")).toHaveValue("126,5");
});

test("FA9: + Middenbak op een zwenkdoos van 200 noemt de nodige lengte", async ({ page }) => {
  await page.locator("#Li").fill("200");
  await page.locator("#Li").press("Tab");
  // BD8: de keuze is grijs, met de weigering als reden
  await expect(snel(page, "middenbak")).toHaveAttribute("aria-disabled", "true");
  await expect(snel(page, "middenbak")).toHaveAttribute("data-tip", /De armen passen niet op de bak\. Maak de doos ten minste [\d,]+ mm lang\./);
});
