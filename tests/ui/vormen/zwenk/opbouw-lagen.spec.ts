// H27, 27.35 BD1–BD8, OB3, OB6, OB8, ZO6, AT1, MO5 (0.9.12, fase E): de bediening van meer lagen, van de romp onder de doos
// en van een trap in het venster Opbouw, en de schuiven in 3D. Met FOTO_MAP=<map> maakt de test schermbeelden van doos 4,
// doos 5 en het proefstuk (dicht, half en open) en van het venster met doos 4 (beeld-bediening-lagen.png).
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const venster = (page: Page) => page.locator("[data-opbouw-venster]");
const bediening = (page: Page) => venster(page).locator("[data-ob-bediening]");
const rijen = (page: Page) => bediening(page).locator("[data-ob-romp]");
const rompVan = (page: Page, naam: string) => bediening(page).locator(`[data-ob-romp="${naam}"]`);
const eigenschappen = (page: Page) => bediening(page).locator("[data-ob-eigenschappen]");
const snel = (page: Page, id: string) => bediening(page).locator(`[data-ob-snel="${id}"]`);
const geest = (page: Page) => page.locator("[data-geest-blokken]").first();
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });

test.use({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await expect(page.locator('[data-basis="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await zorgVoorVenster(page, "Opbouw");
  await expect(bediening(page)).toBeVisible();
});

async function maat(page: Page, id: string, waarde: string) {
  const veld = page.locator(`#${id}`);
  await veld.fill(waarde);
  await veld.press("Tab");
  await expect(veld).toHaveValue(waarde);
}

test("BD6, BD5, BD4: Laag erbij op links en rechts samen; korter geldt voor het paar; OB6: weghalen neemt de laag erboven mee", async ({ page }) => {
  test.setTimeout(120_000);
  await maat(page, "Li", "320");
  await expect(snel(page, "laagErbij")).toBeVisible();
  await snel(page, "laagErbij").click();
  await expect(rijen(page)).toHaveCount(4);
  await expect(rijen(page).nth(1)).toHaveAttribute("data-ob-romp", "r1");
  await expect(rijen(page).nth(1)).toHaveAttribute("data-ob-in", "1");
  await expect(rijen(page).nth(1).locator("[data-ob-titel]")).toHaveAttribute("placeholder", "Zwenkbak links, laag 2");
  await expect(rijen(page).nth(1).locator(".soort")).toHaveText("Laag 2 · zwenk");
  const e = eigenschappen(page);
  await expect(e).toHaveAttribute("data-ob-eigenschappen", "r1");
  await expect(e.locator("[data-ob-paar]")).toHaveAttribute("aria-checked", "true");
  // ZO6: op een zwenkbak alleen de hele rand
  await expect(e.locator('[data-ob-rp="links"]')).toHaveAttribute("aria-disabled", "true");
  await expect(e.locator('[data-ob-rk="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await maat(page, "ob-korter", "10");
  await rompVan(page, "r2").locator("[data-ob-kies]").click();
  await expect(page.locator("#ob-korter")).toHaveValue("10");
  await rompVan(page, "zwenkLinks").locator("[data-ob-weg]").click();
  await expect(bediening(page).locator("[data-ob-bevestig]")).toContainText("Dit vervalt: Zwenkbak links, Zwenkbak links, laag 2, met het armstel");
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rijen(page)).toHaveCount(2);
  await ongedaan(page).click();
  await expect(rijen(page)).toHaveCount(4);
});

test("BD1, ZO6, OB3: + Romp op de gekozen romp; de vrije plaatsen lichten op in 3D; op laag 4 is de knop grijs met de reden", async ({ page }) => {
  test.setTimeout(120_000);
  await maat(page, "Li", "320");
  await bediening(page).locator("[data-ob-nieuw]").click();
  const vorm = bediening(page).locator("[data-ob-nieuw-vorm]");
  await expect(vorm.locator("[data-ob-ouder]")).toHaveText("Nieuwe romp op: Doos");
  await expect(geest(page)).toHaveAttribute("data-geest-blokken", "plaats:bak:midden");
  // een andere romp kiezen terwijl het formulier open staat: zij is de ouder
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  await expect(vorm.locator("[data-ob-ouder]")).toHaveText("Nieuwe romp op: Zwenkbak links");
  await expect(geest(page)).toHaveAttribute("data-geest-blokken", "plaats:zwenkLinks:heleRand");
  await expect(vorm.locator('[data-ob-zone-keuze="links"]')).toHaveAttribute("data-tip", "Op een zwenkbak kan alleen de hele rand.");
  await expect(vorm.locator('[data-ob-koppeling-keuze="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  if (process.env.FOTO_MAP) await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-bediening-plaats.png` });
  await vorm.locator("[data-ob-voeg-toe]").click();
  await expect(rijen(page)).toHaveCount(3);
  await expect(geest(page)).toHaveAttribute("data-geest-blokken", "");
  // doos 5: laag 4 is de bovenste
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 5/);
  await expect(rijen(page)).toHaveCount(8);
  await rompVan(page, "r4").locator("[data-ob-kies]").click();
  await expect(bediening(page).locator("[data-ob-nieuw]")).toHaveAttribute("aria-disabled", "true");
  await expect(bediening(page).locator("[data-ob-nieuw]")).toHaveAttribute("data-tip", "De opbouw is ten hoogste 4 lagen diep. Hang de romp aan een lagere romp.");
  await expect(snel(page, "laagErbij")).toHaveAttribute("aria-disabled", "true");
});

test("BD6, OB8, MO5, FA9: een ladevak eronder, een ladekast met meer rijen, een hoogte die niet past, en weer weg", async ({ page }) => {
  test.setTimeout(120_000);
  await snel(page, "ladevak").click();
  await expect(snel(page, "ladevak")).toHaveAttribute("aria-pressed", "true");
  await expect(rijen(page).nth(0)).toHaveAttribute("data-ob-romp", "r1");
  await expect(bediening(page).locator("[data-ob-doos]")).toHaveCount(1);
  const e = eigenschappen(page);
  await expect(e).toHaveAttribute("data-ob-eigenschappen", "r1");
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("42");
  await e.locator('[data-ob-onder="ladekast"]').click();
  await expect(page.locator("#ob-onder-rijen")).toHaveValue("3");
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("130");
  await maat(page, "ob-onder-rijen", "2");
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("86,5");
  await page.locator("#ob-onder-Hi").fill("20");
  await expect(e.locator('[data-ob-fout="onder-Hi"]')).toContainText("De lades onder de doos passen niet in 20 mm.");
  await page.locator("#ob-onder-Hi").press("Tab");
  await expect(page.locator("#ob-onder-Hi")).toHaveValue("86,5");
  if (process.env.FOTO_MAP) await e.screenshot({ path: `${process.env.FOTO_MAP}/beeld-bediening-onder.png` });
  // BD7: de schuiven noemen de ladekast
  await openDicht(page);
  await expect(page.locator("[data-open-dicht]").getByRole("slider", { name: "Ladekast · Lade 2" })).toBeVisible();
  // (het venster Open en dicht ligt over de snelle keuzes: eerst dicht)
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "Open en dicht" }).click();
  // nog een keer kiezen: de app vraagt eerst (OB6)
  await snel(page, "ladekast").click();
  await expect(bediening(page).locator("[data-ob-bevestig]")).toContainText("Ladekast weghalen?");
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rijen(page)).toHaveCount(2);
  await expect(bediening(page).locator("[data-ob-doos]")).toHaveCount(0);
});

test("BD6, AT1, AT4, FA9: een trap op een vrije rand; het aantal bakjes en de open hoek; weghalen neemt de hele trap mee", async ({ page }) => {
  test.setTimeout(120_000);
  await expect(snel(page, "trap")).toHaveAttribute("data-tip", "De rand van de doos is bezet. Haal eerst weg wat erop staat.");
  for (const n of ["zwenkLinks", "zwenkRechts"]) {
    await rompVan(page, n).locator("[data-ob-weg]").click();
    await bediening(page).locator("[data-ob-weg-ja]").click();
  }
  await expect(rijen(page)).toHaveCount(0);
  await maat(page, "Li", "280");
  await snel(page, "trap").click();
  await expect(rijen(page)).toHaveCount(3);
  await expect(rijen(page).nth(1).locator("[data-ob-titel]")).toHaveAttribute("placeholder", "Bakje 2 van de trap");
  const e = eigenschappen(page);
  await expect(e).toContainText("Eigenschappen van Trap");
  await expect(e.locator("[data-ob-rk]")).toHaveCount(0);
  await maat(page, "ob-trap-aantal", "2");
  await expect(rijen(page)).toHaveCount(2);
  await expect(page.locator("#ob-arm-openHoek")).toHaveValue("100");
  await maat(page, "ob-arm-openHoek", "110");
  await expect(bediening(page).locator("[data-ob-nieuw]")).toHaveAttribute("aria-disabled", "true");
  await rijen(page).nth(1).locator("[data-ob-weg]").click();
  await expect(bediening(page).locator("[data-ob-bevestig]")).toContainText("Trap weghalen?");
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rijen(page)).toHaveCount(0);
  await expect(eigenschappen(page)).toHaveCount(0);
});

test("BD3: slepen naar een andere romp: wat eraan hangt, gaat mee", async ({ page }) => {
  test.setTimeout(120_000);
  await maat(page, "Li", "320");
  await snel(page, "laagErbij").click();
  await rompVan(page, "r2").locator("[data-ob-weg]").click();
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rijen(page)).toHaveCount(3);
  await rompVan(page, "r1").locator("[data-ob-sleep]").hover();
  await page.mouse.down();
  await page.mouse.move(700, 500, { steps: 5 });
  const doel = bediening(page).locator('[data-ob-sleep-ouder="zwenkRechts"][data-ob-sleep-zone="heleRand"]');
  await expect(doel).toHaveClass(/vrij/);
  await doel.hover();
  await page.mouse.up();
  await expect(rijen(page).nth(2)).toHaveAttribute("data-ob-romp", "r1");
  await expect(rijen(page).nth(2)).toHaveAttribute("data-ob-in", "1");
  await expect(rompVan(page, "r1").locator("[data-ob-titel]")).toHaveAttribute("placeholder", "Zwenkbak rechts, laag 2");
});

for (const [id, kies, aantal, kern] of [["doos4", /doos 4/, 6, "r2"], ["doos5", /doos 5/, 8, "r4"], ["proefstuk", /proefstuk/i, 3, "r1"]] as const)
  test(`FA10, BD7, VG1: ${id}: de boom, en de schuif Alles dicht, half en open`, async ({ page }) => {
    test.setTimeout(180_000);
    await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), kies);
    await expect(rijen(page)).toHaveCount(aantal);
    await rompVan(page, kern).locator("[data-ob-kies]").click();
    await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", kern);
    const map = process.env.FOTO_MAP;
    if (map && id === "doos4") {
      await page.mouse.move(800, 60);
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${map}/beeld-bediening-lagen.png` });
    }
    if (map) await eigenschappen(page).screenshot({ path: `${map}/beeld-bediening-${id}.png` });
    await openDicht(page);
    const alles = page.locator("[data-open-dicht]").getByRole("slider", { name: "Alles" });
    for (const [stand, naam] of [["0", "dicht"], ["0.5", "half"], ["1", "open"]] as const) {
      await alles.fill(stand);
      await expect(alles).toHaveValue(stand);
      if (map) {
        await page.mouse.move(800, 60);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${map}/beeld-${id}-${naam}.png` });
      }
    }
  });
