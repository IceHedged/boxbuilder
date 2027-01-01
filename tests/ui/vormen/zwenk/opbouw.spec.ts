// H27, 27.35 BD1–BD6, OB6, MO3, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw in het venster Opbouw:
// een voorbeeld kiezen, een romp op de rand toevoegen (zone en koppeling) en weghalen, een titel geven, de werkwijze voor
// de gaten en het been van de splitpen; van de gekozen romp de koppeling, de plaats, de maten, het armstel en het handvat;
// links en rechts gelijk; de snelle keuze Middenbak; slepen naar een andere zone. Met FOTO_MAP=<map> maakt de test een
// schermbeeld van het venster met doos 6 (beeld-bediening-doos6.png) en met de gekozen middenbak (beeld-bediening-2.png).
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const venster = (page: Page) => page.locator("[data-opbouw-venster]");
const bediening = (page: Page) => venster(page).locator("[data-ob-bediening]");
const rompen = (page: Page) => bediening(page).locator("[data-ob-romp]");
const boomRompen = (page: Page) => venster(page).locator('[data-opbouw-boom] [data-opbouw="romp"]');

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
});

async function kiesBasis(page: Page) {
  await page.locator('[data-basis="zwenk"]').click();
  await expect(page.locator('[data-basis="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await zorgVoorVenster(page, "Opbouw");
  await expect(bediening(page)).toBeVisible();
}

test("een andere basis heeft geen bediening van de opbouw; de standaard toont haar twee bakken en prikken (BO4)", async ({ page }) => {
  await zorgVoorVenster(page, "Opbouw");
  await expect(venster(page).locator("[data-opbouw-boom]")).toBeVisible();
  await expect(bediening(page)).toHaveCount(0);
  await kiesBasis(page);
  await expect(rompen(page)).toHaveCount(2);
  await expect(rompen(page).nth(0)).toHaveAttribute("data-ob-romp", "zwenkLinks");
  await expect(bediening(page).locator('[data-ob-gaten="prikken"]')).toHaveAttribute("aria-pressed", "true");
  await expect(bediening(page).locator("#ob-been")).toHaveCount(0);
});

test("BD1, OB6, BD4: een middenbak erbij, een titel, en weer weg (de app vraagt eerst); FA9: een weigering bij de muis", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesBasis(page);
  // BD1: de bezette zones zijn grijs met hun reden; zwenk kan niet op het midden
  await bediening(page).locator("[data-ob-nieuw]").click();
  const vorm = bediening(page).locator("[data-ob-nieuw-vorm]");
  await expect(vorm.locator('[data-ob-zone-keuze="links"]')).toHaveAttribute("aria-disabled", "true");
  await expect(vorm.locator('[data-ob-zone-keuze="links"]')).toHaveAttribute("data-tip", "Deze zone is bezet.");
  await expect(vorm.locator('[data-ob-zone-keuze="midden"]')).toHaveAttribute("aria-pressed", "true");
  await expect(vorm.locator('[data-ob-koppeling-keuze="zwenk"]')).toHaveAttribute("aria-disabled", "true");
  await expect(vorm.locator('[data-ob-koppeling-keuze="vast"]')).toHaveAttribute("aria-pressed", "true");
  // FA9: de doos van 200 is te kort voor een middenbak tussen de zwenkbakken: de weigering staat bij de muis, er verandert niets
  await vorm.locator("[data-ob-voeg-toe]").click();
  await expect(page.locator("[data-weigering]")).toContainText("De armen passen niet op de bak. Maak de doos ten minste 239 mm lang.");
  await expect(rompen(page)).toHaveCount(2);
  await expect(boomRompen(page)).toHaveCount(3);
  await page.locator("#Li").fill("300");
  await page.locator("#Li").press("Enter");
  await expect(page.locator("#Li")).toHaveValue("300");
  await vorm.locator("[data-ob-voeg-toe]").click();
  await expect(rompen(page)).toHaveCount(3);
  await expect(rompen(page).nth(2)).toHaveAttribute("data-ob-koppeling", "vast");
  await expect(rompen(page).nth(2).locator("[data-ob-titel]")).toHaveAttribute("placeholder", "Middenbak");
  await expect(boomRompen(page)).toHaveCount(4);
  // een tweede romp op de rand van de doos kan niet: alle zones zijn bezet (BD1: de gekozen romp is de ouder: eerst de doos kiezen)
  await boomRompen(page).nth(0).click();
  await bediening(page).locator("[data-ob-nieuw]").click();
  await expect(vorm.locator("[data-ob-voeg-toe]")).toBeDisabled();
  await vorm.locator("[data-ob-nieuw-nee]").click();
  // BD4: een titel
  const titel = rompen(page).nth(2).locator("[data-ob-titel]");
  await titel.fill("Potloden");
  await titel.press("Enter");
  await expect(boomRompen(page).nth(3)).toHaveText("Potloden");
  // OB6: weghalen vraagt eerst en noemt wat vervalt
  await rompen(page).nth(2).locator("[data-ob-weg]").click();
  const vraag = bediening(page).locator("[data-ob-bevestig]");
  await expect(vraag).toContainText("Potloden weghalen?");
  await expect(vraag).toContainText("Dit vervalt: Potloden, met wat erin zit.");
  await vraag.locator("[data-ob-weg-nee]").click();
  await expect(rompen(page)).toHaveCount(3);
  await rompen(page).nth(2).locator("[data-ob-weg]").click();
  await vraag.locator("[data-ob-weg-ja]").click();
  await expect(rompen(page)).toHaveCount(2);
  await expect(boomRompen(page)).toHaveCount(3);
  // één stap Ongedaan maken per handeling
  await ongedaan(page).click();
  await expect(rompen(page)).toHaveCount(3);
});

test("BO4, BO5: boren zet het been van de splitpen erbij (8 tot en met 25); prikken haalt het weg", async ({ page }) => {
  await kiesBasis(page);
  await bediening(page).locator('[data-ob-gaten="boren"]').click();
  await expect(bediening(page).locator('[data-ob-gaten="boren"]')).toHaveAttribute("aria-pressed", "true");
  const been = bediening(page).locator("#ob-been");
  await expect(been).toHaveValue("12");
  // de splitpen in Eigenschappen volgt de standaard van boren (BO2)
  await expect(page.locator("#zwenk-splitpen")).toHaveValue("3");
  await been.fill("20");
  await been.press("Enter");
  await expect(been).toHaveValue("20");
  await ongedaan(page).click();
  await expect(been).toHaveValue("12");
  await bediening(page).locator('[data-ob-gaten="prikken"]').click();
  await expect(bediening(page).locator("#ob-been")).toHaveCount(0);
  await expect(page.locator("#zwenk-splitpen")).toHaveValue("4");
});

test("FA10: het voorbeeld doos 6 vervangt het ontwerp; Ongedaan maken gaat terug", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesBasis(page);
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 6/);
  await expect(rompen(page)).toHaveCount(3);
  await expect(rompen(page).nth(2)).toHaveAttribute("data-ob-zone", "midden");
  await expect(bediening(page).locator('[data-ob-gaten="boren"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#Li")).toHaveValue("300");
  // FA10: het ontwerp heet naar het voorbeeld
  await expect(page.locator("[data-titel]:visible")).toHaveText("Doos met middenbak en handvat (doos 6) •");
  // OB6: bij een zwenkbak noemt de vraag ook het armstel
  await rompen(page).nth(0).locator("[data-ob-weg]").click();
  await expect(bediening(page).locator("[data-ob-bevestig]")).toContainText("Dit vervalt: Zwenkbak links, met het armstel en wat erin zit.");
  await bediening(page).locator("[data-ob-weg-nee]").click();
  if (process.env.FOTO_MAP) {
    await page.waitForTimeout(800);
    await page.getByRole("dialog", { name: "Opbouw", exact: true }).screenshot({ path: `${process.env.FOTO_MAP}/beeld-bediening-doos6.png` });
  }
  await ongedaan(page).click();
  await expect(rompen(page)).toHaveCount(2);
  await expect(page.locator("#Li")).toHaveValue("200");
});

const eigenschappen = (page: Page) => bediening(page).locator("[data-ob-eigenschappen]");
const rompVan = (page: Page, naam: string) => bediening(page).locator(`[data-ob-romp="${naam}"]`);

test("OU1: de standaard: de werkromp is de doos, er staan geen eigenschappen; BD2: een romp kiezen in de boom of in de lijst toont ze", async ({ page }) => {
  await kiesBasis(page);
  await expect(eigenschappen(page)).toHaveCount(0);
  await expect(bediening(page).locator('[data-ob-snel="middenbak"]')).toBeVisible();
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "zwenkLinks");
  await expect(rompVan(page, "zwenkLinks").locator("[data-ob-kies]")).toHaveAttribute("aria-pressed", "true");
  await expect(boomRompen(page).nth(1)).toHaveAttribute("aria-pressed", "true");
  // de standaard: zwenk, links, een paar, de maten afgeleid, de breedte volgt de doos, geen handvat
  const e = eigenschappen(page);
  await expect(e.locator('[data-ob-rk="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await expect(e.locator('[data-ob-rp="links"]')).toHaveAttribute("aria-pressed", "true");
  await expect(e.locator('[data-ob-rp="rechts"]')).toHaveAttribute("aria-disabled", "true");
  await expect(e.locator("[data-ob-paar]")).toHaveAttribute("aria-checked", "true");
  await expect(e.locator("#ob-Li")).toHaveValue("97");
  await expect(e.locator("#ob-Wi")).toBeDisabled();
  await expect(e.locator("#ob-arm-lagen")).toHaveValue("3");
  await expect(e.locator("[data-ob-handvat]")).toHaveAttribute("aria-disabled", "true");
  // BD2: de boom kiest de andere romp
  await boomRompen(page).nth(2).click();
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "zwenkRechts");
  await boomRompen(page).nth(0).click();
  await expect(eigenschappen(page)).toHaveCount(0);
});

test("BD6, BD4, MO3, FA9: de snelle keuze Middenbak; haar lengte vastzetten en weer afleiden; een weigering staat bij het veld; het handvat van doos 6", async ({ page }) => {
  test.setTimeout(180_000);
  await kiesBasis(page);
  await page.locator("#Li").fill("300");
  await page.locator("#Li").press("Enter");
  // BD6: één klik: een vaste bak op het midden; zij is de gekozen romp
  await bediening(page).locator('[data-ob-snel="middenbak"]').click();
  await expect(rompen(page)).toHaveCount(3);
  const e = eigenschappen(page);
  await expect(e).toHaveAttribute("data-ob-eigenschappen", "r1");
  await expect(bediening(page).locator('[data-ob-snel="middenbak"]')).toHaveAttribute("aria-disabled", "true");
  await expect(e.locator('[data-ob-rk="vast"]')).toHaveAttribute("aria-pressed", "true");
  await expect(e.locator('[data-ob-rk="zwenk"]')).toHaveAttribute("aria-disabled", "true");
  await expect(e.locator("[data-ob-paar]")).toHaveCount(0);
  await expect(e.locator("#ob-arm-lagen")).toHaveCount(0);
  // BD4, OB5: de lengte is afgeleid (56); vastzetten op 70; het slot zet haar weer op afgeleid
  const li = e.locator("#ob-Li");
  await expect(li).toHaveValue("56");
  await li.fill("70");
  await li.press("Tab");
  await expect(li).toHaveValue("70");
  // FA9: een lengte die niet past: de reden en de remedie staan bij het veld; het ontwerp verandert niet
  await li.fill("400");
  await expect(e.locator('[data-ob-fout="maat-Li"]')).toContainText("Deze maat past niet");
  await li.press("Tab");
  await expect(li).toHaveValue("70");
  await e.locator(".veld", { has: page.locator("#ob-Li") }).getByRole("button").click();
  await expect(li).toHaveValue("56");
  await expect(e.locator('[data-ob-fout="maat-Li"]')).toHaveCount(0);
  // KL5: de koppeling Los
  await e.locator('[data-ob-rk="los"]').click();
  await expect(rompVan(page, "r1")).toHaveAttribute("data-ob-koppeling", "los");
  await ongedaan(page).click();
  await expect(rompVan(page, "r1")).toHaveAttribute("data-ob-koppeling", "vast");
  // MO3, FA22: een bak zonder schot kan een handvat krijgen (het schot komt erbij); het staat uit
  await expect(e.locator("[data-ob-handvat]")).not.toHaveAttribute("aria-disabled", "true");
  await expect(e.locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "false");
  // doos 6 heeft het handvatschot: de uitsteek 40; 60 kan; uit en weer aan
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 6/);
  await rompVan(page, "r1").locator("[data-ob-kies]").click();
  await expect(e.locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "true");
  const uitsteek = e.locator("#ob-uitsteek");
  await expect(uitsteek).toHaveValue("40");
  if (process.env.FOTO_MAP) {
    await page.mouse.move(700, 60);
    await page.waitForTimeout(800);
    await page.getByRole("dialog", { name: "Opbouw", exact: true }).screenshot({ path: `${process.env.FOTO_MAP}/beeld-bediening-2.png` });
  }
  await uitsteek.fill("60");
  await uitsteek.press("Tab");
  await expect(uitsteek).toHaveValue("60");
  await e.locator("[data-ob-handvat]").click();
  await expect(e.locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "false");
  await expect(e.locator("#ob-uitsteek")).toHaveCount(0);
  await e.locator("[data-ob-handvat]").click();
  await expect(e.locator("#ob-uitsteek")).toHaveValue("40");
});

test("BD5, BD4, AK7: links en rechts samen; de schakelaar zet de koppeling van het paar uit; het armstel", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesBasis(page);
  await page.locator("#Li").fill("300");
  await page.locator("#Li").press("Enter");
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  const e = eigenschappen(page);
  // BD5: de hoogte van de linker bak geldt ook voor de rechter
  const hi = e.locator("#ob-Hi");
  await expect(hi).toHaveValue("38");
  await hi.fill("45");
  await hi.press("Tab");
  await rompVan(page, "zwenkRechts").locator("[data-ob-kies]").click();
  await expect(e).toHaveAttribute("data-ob-eigenschappen", "zwenkRechts");
  await expect(e.locator("#ob-Hi")).toHaveValue("45");
  // AK7: de breedte van de arm, voor het paar
  const breed = e.locator("#ob-arm-breedte");
  await expect(breed).toHaveValue("15");
  await breed.fill("20");
  await breed.press("Tab");
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  await expect(e.locator("#ob-arm-breedte")).toHaveValue("20");
  // de schakelaar uit: alleen deze romp wijzigt
  await e.locator("[data-ob-paar]").click();
  await expect(e.locator("[data-ob-paar]")).toHaveAttribute("aria-checked", "false");
  await e.locator('[data-ob-rk="los"]').click();
  await expect(rompVan(page, "zwenkLinks")).toHaveAttribute("data-ob-koppeling", "los");
  await expect(rompVan(page, "zwenkRechts")).toHaveAttribute("data-ob-koppeling", "zwenk");
  await expect(e.locator("#ob-arm-breedte")).toHaveCount(0);
  await expect(e.locator("#ob-Wi")).toBeEnabled();
});

test("BD3, BD1: slepen naar een andere zone: de vrije zones lichten op, een bezette zone is grijs; de plaats in de eigenschappen doet hetzelfde", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesBasis(page);
  // de rechter bak weg; de linker bak los: zij kan naar het midden, naar rechts en naar de hele rand
  await rompVan(page, "zwenkRechts").locator("[data-ob-weg]").click();
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rompen(page)).toHaveCount(1);
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  const e = eigenschappen(page);
  // FA9: een zwenkbak kan niet naar het midden: de weigering staat bij de plaats
  await e.locator('[data-ob-rp="midden"]').click();
  await expect(e.locator('[data-ob-fout="plaats"]')).toContainText("Op deze plaats kan deze romp niet staan.");
  await e.locator('[data-ob-rk="los"]').click();
  await e.locator('[data-ob-rp="midden"]').click();
  await expect(rompVan(page, "zwenkLinks")).toHaveAttribute("data-ob-zone", "midden");
  // BD3: slepen aan de greep naar de zone rechts
  const greep = rompVan(page, "zwenkLinks").locator("[data-ob-sleep]");
  await greep.hover();
  await page.mouse.down();
  await page.mouse.move(200, 300, { steps: 5 });
  const zones = bediening(page).locator("[data-ob-sleep-zones]");
  await expect(zones.locator("[data-ob-sleep-zone]")).toHaveCount(3);
  await expect(zones.locator('[data-ob-sleep-zone="rechts"]')).toHaveClass(/vrij/);
  await zones.locator('[data-ob-sleep-zone="rechts"]').hover();
  await page.mouse.up();
  await expect(rompVan(page, "zwenkLinks")).toHaveAttribute("data-ob-zone", "rechts");
  await expect(zones).toHaveCount(0);
  await ongedaan(page).click();
  await expect(rompVan(page, "zwenkLinks")).toHaveAttribute("data-ob-zone", "midden");
});

for (const [b, h] of [[1280, 720], [1920, 1080]] as const)
  test(`BD1, BD4: op ${b} × ${h} blijft het venster boven de onderrand en is elke knop te bereiken`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: b, height: h });
    await kiesBasis(page);
    await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 6/);
    await rompVan(page, "r1").locator("[data-ob-kies]").click();
    await expect(eigenschappen(page)).toBeVisible();
    const dialoog = page.getByRole("dialog", { name: "Opbouw", exact: true });
    const werk = page.locator(".werk").filter({ has: venster(page) });
    /** Het venster eindigt binnen het werkvlak, en het werkvlak zelf schoof niet. */
    const binnen = async () => {
      const [v, w] = [(await dialoog.boundingBox())!, (await werk.boundingBox())!];
      expect(v.y).toBeGreaterThanOrEqual(w.y);
      expect(v.y + v.height).toBeLessThanOrEqual(w.y + w.height);
      expect(v.height).toBeGreaterThanOrEqual(200);
      expect(await werk.evaluate((el) => el.scrollTop)).toBe(0);
    };
    await binnen();
    const plus = bediening(page).locator("[data-ob-nieuw]");
    await plus.focus();
    await expect(plus).toBeInViewport({ ratio: 1 });
    await binnen();
    if (process.env.FOTO_MAP) {
      await page.mouse.move(b / 2, 60);
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-opbouw-venster-${h}.png` });
    }
    // OB6: de vraag komt in beeld
    await rompVan(page, "r1").locator("[data-ob-weg]").click();
    await expect(bediening(page).locator("[data-ob-weg-ja]")).toBeInViewport({ ratio: 1 });
    await bediening(page).locator("[data-ob-weg-nee]").click();
    // helemaal naar beneden gesleept: het venster houdt ruimte om te schuiven
    const kop = (await dialoog.boundingBox())!;
    await page.mouse.move(kop.x + 60, kop.y + 9);
    await page.mouse.down();
    await page.mouse.move(kop.x + 60, h - 2, { steps: 4 });
    await page.mouse.up();
    expect((await dialoog.boundingBox())!.y).toBeGreaterThan(kop.y + 50);
    await binnen();
  });

test("FA10: in de Engelse app heet een voorbeeld naar het voorbeeld in het Engels", async ({ page }) => {
  await kiesBasis(page);
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Beeld" }).click();
  await page.getByRole("menuitem", { name: /Taal/ }).hover();
  await page.getByRole("menuitem", { name: "English" }).click();
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /box 6/);
  await expect(page.locator("[data-titel]:visible")).toHaveText("Box with centre tray and handle (box 6) •");
});
