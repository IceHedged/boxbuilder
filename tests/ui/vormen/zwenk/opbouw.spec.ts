// H27, 27.35 BD1, BD4, OB6, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw in het venster Opbouw:
// een voorbeeld kiezen, een romp op de rand toevoegen (zone en koppeling) en weghalen, een titel geven, de werkwijze voor
// de gaten en het been van de splitpen. Met FOTO_MAP=<map> maakt de test een schermbeeld van het venster met doos 6.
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
  await expect(page.locator("[data-weigering]")).toContainText("De armen passen niet op de bak. Maak de doos langer.");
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
  // een tweede romp op het midden kan niet: alle zones zijn bezet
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
  await expect(vraag).toContainText("Dit vervalt: Potloden");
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
  if (process.env.FOTO_MAP) {
    await page.waitForTimeout(800);
    await page.getByRole("dialog", { name: "Opbouw", exact: true }).screenshot({ path: `${process.env.FOTO_MAP}/beeld-bediening-doos6.png` });
  }
  await ongedaan(page).click();
  await expect(rompen(page)).toHaveCount(2);
  await expect(page.locator("#Li")).toHaveValue("200");
});
