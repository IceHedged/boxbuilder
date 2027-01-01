// H27, 27.35 MO6; 27.31 EG1–EG3 (0.9.12, fase G): "Bewaar als module…" voor een romp van de opbouw, en haar plaatsen in een ander
// ontwerp: een zwenkbak met een klep (doos 2 naar doos 6), een romp met twee lagen, een trap; weigeren, Ongedaan maken, en
// opslaan en weer openen. Met FOTO_MAP=<map> maakt de test het schermbeeld beeld-romp-module.png.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const venster = (page: Page) => page.locator("[data-opbouw-venster]");
const bediening = (page: Page) => venster(page).locator("[data-ob-bediening]");
const rijen = (page: Page) => bediening(page).locator("[data-ob-romp]");
const rompVan = (page: Page, naam: string) => bediening(page).locator(`[data-ob-romp="${naam}"]`);
const bewaarKnop = (page: Page) => page.locator("[data-module-bewaar]");
const bieb = (page: Page) => page.locator("[data-modules]");
const rij = (page: Page, naam: string) => bieb(page).locator("li[data-module]").filter({ has: page.locator(`[data-module-naam="${naam}"]`) });
const plaatsen = (page: Page) => bediening(page).locator("[data-ob-module]");
const plek = (page: Page, ouder: string, zone: string) => plaatsen(page).locator(`[data-ob-module-ouder="${ouder}"][data-ob-module-zone="${zone}"]`);
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const geest = (page: Page) => page.locator("[data-geest-blokken]").first();
const cel = (page: Page, soort: string, romp: string) => venster(page).locator(`[data-opbouw="${soort}"][data-opbouw-pad^="${romp}~"]`);

test.use({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

const fouten: string[] = [];
test.beforeEach(async ({ page }) => {
  fouten.length = 0;
  page.on("pageerror", (e) => fouten.push(e.message));
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await expect(page.locator('[data-basis="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await zorgVoorVenster(page, "Opbouw");
  await expect(bediening(page)).toBeVisible();
});
test.afterEach(() => expect(fouten).toEqual([]));

const voorbeeld = (page: Page, naam: RegExp) => kiesUit(bediening(page).getByTestId("ob-voorbeeld"), naam);

async function bewaar(page: Page, romp: string, naam: string) {
  await rompVan(page, romp).locator("[data-ob-kies]").click();
  await expect(bewaarKnop(page)).not.toHaveAttribute("aria-disabled", "true");
  await bewaarKnop(page).click();
  await page.locator("[data-module-naam]:is(input)").fill(naam);
  await page.locator("[data-module-bewaar-nu]").click();
  await expect(page.locator("[data-module-bericht]")).toContainText(`De module "${naam}" is bewaard.`);
}
async function haalWeg(page: Page, romp: string) {
  await rompVan(page, romp).locator("[data-ob-weg]").click();
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await expect(rompVan(page, romp)).toHaveCount(0);
}

test("MO6: de zwenkbak met een klep van doos 2 op doos 6; Ongedaan maken; opslaan en weer openen", async ({ page }) => {
  test.setTimeout(180_000);
  await voorbeeld(page, /doos 2/);
  // de doos zelf is geen module: grijs, zoals altijd zonder een gekozen cel
  await bediening(page).page().locator('[data-opbouw-venster] [data-opbouw="romp"]').first().click();
  await expect(bewaarKnop(page)).toHaveAttribute("data-tip", /^Er is geen cel gekozen\./);
  await rompVan(page, "zwenkLinks").locator("[data-ob-kies]").click();
  await bewaarKnop(page).click();
  await expect(page.locator("[data-module-romp]")).toHaveText("Je bewaart deze romp: Zwenkbak links. Wat aan haar hangt, gaat mee.");
  await bewaar(page, "zwenkLinks", "Bak met klep");
  await expect(page.locator("[data-module-bericht]")).toContainText("Niet mee bewaard: het papier.");

  await voorbeeld(page, /doos 6/);
  await haalWeg(page, "zwenkLinks");
  await page.locator("[data-modules-open]").click();
  await expect(rij(page, "Bak met klep").locator("[data-module-soort]")).toHaveText("Romp");
  await rij(page, "Bak met klep").locator("[data-module-kies]").click();
  await expect(bieb(page).locator("[data-modules-hulp]")).toHaveText("Kies in het venster Opbouw een plaats voor deze romp; Esc stopt.");
  await expect(plaatsen(page)).toBeVisible();
  await expect(plek(page, "bak", "links")).not.toHaveAttribute("aria-disabled", "true");
  await expect(plek(page, "bak", "rechts")).toHaveCount(0);
  await expect(geest(page)).toHaveAttribute("data-geest-blokken", /plaats:bak:links/);
  if (process.env.FOTO_MAP) await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-romp-module.png` });
  // EG2: Esc stopt
  await page.keyboard.press("Escape");
  await expect(plaatsen(page)).toHaveCount(0);
  await expect(geest(page)).toHaveAttribute("data-geest-blokken", "");

  await rij(page, "Bak met klep").locator("[data-module-kies]").click();
  await plek(page, "bak", "links").click();
  await expect(plaatsen(page)).toHaveCount(0);
  await expect(rijen(page)).toHaveCount(3);
  await expect(rijen(page).first()).toHaveAttribute("data-ob-romp", "r2");
  await expect(rijen(page).first()).toHaveAttribute("data-ob-zone", "links");
  await expect(rijen(page).first()).toHaveAttribute("data-ob-koppeling", "zwenk");
  await expect(rompVan(page, "r2").locator("[data-ob-kies]")).toHaveAttribute("aria-pressed", "true");
  await expect(cel(page, "dek", "r2")).toHaveCount(1);
  if (process.env.FOTO_MAP) await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-romp-module-na.png` });

  // één stap Ongedaan maken, en weer terug
  await ongedaan(page).click();
  await expect(rijen(page)).toHaveCount(2);
  await werkbalk(page).getByRole("button", { name: /^Opnieuw/ }).click();
  await expect(rijen(page)).toHaveCount(3);

  // opslaan en weer openen: de romp en haar klep staan er nog
  const download = page.waitForEvent("download");
  await werkbalk(page).getByRole("button", { name: /^Opslaan/ }).first().click();
  const tekst = readFileSync((await (await download).path())!);
  await nieuwOntwerp(page, "modulair", "leeg");
  await expect(rijen(page)).toHaveCount(0);
  // MO6: in een andere doos is de romp grijs, met de reden
  const kies = rij(page, "Bak met klep").locator("[data-module-kies]");
  await expect(kies).toHaveAttribute("aria-disabled", "true");
  await expect(kies).toHaveAttribute("data-tip", "Bak met klep · Deze module is een romp van een zwenkdoos. Open een zwenkdoos en zet de romp daar op een vrije plaats.");
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "doos.boxbuilder", mimeType: "application/json", buffer: tekst });
  await expect(rijen(page)).toHaveCount(3);
  await expect(rijen(page).first()).toHaveAttribute("data-ob-romp", "r2");
  await expect(cel(page, "dek", "r2")).toHaveCount(1);
});

test("MO6, OB3: een romp met twee lagen; een plaats waar zij te diep wordt, is grijs met de reden; de bibliotheek blijft na opnieuw laden", async ({ page }) => {
  test.setTimeout(180_000);
  await voorbeeld(page, /doos 4/);
  // de romp onder de doos: grijs met de reden
  await bediening(page).locator("[data-ob-in='0'] [data-ob-kies]").first().click();
  await expect(bewaarKnop(page)).toHaveAttribute("data-tip", /^De romp onder de doos is geen module/);
  await bewaar(page, "zwenkLinks", "Twee lagen");
  await page.locator("[data-modules-open]").click();
  await expect(rij(page, "Twee lagen").locator("[data-module-soort]")).toHaveText("2 rompen");
  await haalWeg(page, "zwenkLinks");
  const aantal = await rijen(page).count();
  await rij(page, "Twee lagen").locator("[data-module-kies]").click();
  await plek(page, "bak", "links").click();
  await expect(rijen(page)).toHaveCount(aantal + 2);
  await ongedaan(page).click();
  await expect(rijen(page)).toHaveCount(aantal);
  // doos 5: op laag 4 past niets meer: daar is geen plaats; een laag lager is zij te diep
  await voorbeeld(page, /doos 5/);
  await haalWeg(page, "r4");
  await rij(page, "Twee lagen").locator("[data-module-kies]").click();
  await expect(plek(page, "r2", "heleRand")).toHaveAttribute("data-tip", "De opbouw is ten hoogste 4 lagen diep. Hang de romp aan een lagere romp.");
  await plek(page, "r2", "heleRand").click({ force: true });
  await expect(plaatsen(page)).toBeVisible();
  await plaatsen(page).locator("[data-ob-module-nee]").click();
  await expect(plaatsen(page)).toHaveCount(0);

  await page.reload();
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await zorgVoorVenster(page, "Eigen modules");
  await expect(rij(page, "Twee lagen").locator("[data-module-soort]")).toHaveText("2 rompen");
});

test("MO6, AT1: een trap gaat als geheel", async ({ page }) => {
  test.setTimeout(120_000);
  await voorbeeld(page, /proefstuk|[Tt]rap/);
  await bewaar(page, "r2", "Mijn trap");
  await haalWeg(page, "r1");
  await expect(rijen(page)).toHaveCount(0);
  await page.locator("[data-modules-open]").click();
  await expect(rij(page, "Mijn trap").locator("[data-module-soort]")).toHaveText("3 rompen");
  await rij(page, "Mijn trap").locator("[data-module-kies]").click();
  await plek(page, "bak", "heleRand").click();
  await expect(rijen(page)).toHaveCount(3);
  await ongedaan(page).click();
  await expect(rijen(page)).toHaveCount(0);
});
