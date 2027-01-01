// 27.35 FA22, FA23 (0.9.12): het geval van de gebruiker: doos 6, een lege middenbak, twee vakken: het paneel Vakken toont ook het
// schot over de lange zijde, en het is te kiezen; Draai en slepen werken. Het handvat staat op de lange of de korte zijde.
// Met FOTO_MAP=<map>: beeld-vakken-middenbak.png en beeld-handvat-kant.png.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const bediening = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-bediening]");
const eigenschappen = (page: Page) => bediening(page).locator("[data-ob-eigenschappen]");
const paneel = (page: Page) => page.getByTestId("vakkenpaneel");
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });
const maten = (page: Page) => paneel(page).locator("svg.diagram text").allInnerTexts();
/** De maat van elk vak: [langs Li, langs Wi] in mm. */
const vakken = async (page: Page) => (await paneel(page).locator("svg.diagram text").allTextContents()).map((s) => s.replace("🔒", "").split("×").map((x) => Number(x.trim().replace(",", "."))));
const foto = async (page: Page, naam: string) => {
  if (!process.env.FOTO_MAP) return;
  await page.mouse.move(700, 130);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${process.env.FOTO_MAP}/${naam}.png` });
};

test.use({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

/** Doos 6 met een lege middenbak, en de middenbak gekozen. */
async function legeMiddenbak(page: Page) {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /doos 6/);
  await bediening(page).locator('[data-ob-romp="r1"] [data-ob-kies]').click();
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "r1");
  await expect(paneel(page).locator("h2")).toContainText("Middenbak");
  await page.locator("#aantal-vakken").fill("1");
  await paneel(page).locator('[data-variant="rijen 1"]').click();
  await expect(paneel(page).locator("svg.diagram text")).toHaveCount(1);
}

test("FA23: twee vakken in de lege middenbak van doos 6: het schot over de lange zijde staat erbij en is te kiezen; Draai en slepen werken", async ({ page }) => {
  test.setTimeout(120_000);
  await legeMiddenbak(page);
  await page.locator("#aantal-vakken").fill("2");
  const kaarten = paneel(page).locator('.variant:not([data-variant="huidig"])');
  await expect(kaarten.filter({ hasText: "rijen 2" })).toHaveCount(1);
  const namen = await kaarten.allInnerTexts();
  // elk onderschrift is anders (het waren twee keer "rijen 1 + 1")
  expect(new Set(namen).size).toBe(namen.length);
  expect(namen.map((n) => n.trim())).toContain("rijen 1 + 1, verdeeld 1,6 : 1");
  await paneel(page).scrollIntoViewIfNeeded();
  await foto(page, "beeld-vakken-middenbak");
  await paneel(page).locator('[data-variant="rijen 2"]').click();
  await expect(paneel(page).locator("svg.diagram text")).toHaveCount(2);
  // twee vakken van ruim 26 × 149: het schot loopt langs de lange zijde
  for (const [x, z] of await vakken(page)) {
    expect(x).toBeLessThan(28);
    expect(z).toBeGreaterThan(145);
  }
  // Draai: het schot over de korte zijde, en weer terug
  const draai = paneel(page).getByRole("button", { name: "Draai", exact: true });
  await draai.click();
  for (const [x] of await vakken(page)) expect(x).toBeGreaterThan(50);
  await draai.click();
  for (const [, z] of await vakken(page)) expect(z).toBeGreaterThan(145);
  await expect(paneel(page).locator("p.fout")).toHaveCount(0);
  // slepen: het schot 3 mm opzij
  const voor = (await vakken(page))[0]![0]!;
  const schot = (await paneel(page).locator("svg.diagram .schot").boundingBox())!;
  const mm = (await paneel(page).locator("svg.diagram > g > rect").first().boundingBox())!.height / 149.6;
  await page.mouse.move(schot.x + schot.width / 2, schot.y + 20);
  await page.mouse.down();
  await page.mouse.move(schot.x + schot.width / 2 + 3 * mm, schot.y + 20, { steps: 4 });
  await page.mouse.up();
  expect((await vakken(page))[0]![0]! - voor).toBeCloseTo(3, 0);
  expect((await maten(page)).length).toBe(2);
});

test("FA23: de lege doos zelf houdt 1 : 4 en haar onderschriften", async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await page.getByRole("button", { name: "Doos · vakken" }).click();
  await page.locator("#aantal-vakken").fill("2");
  await expect(paneel(page).locator('[data-variant="rijen 1 + 1"]').first()).toBeVisible();
  for (const n of await paneel(page).locator(".variant").allInnerTexts()) expect(n).not.toContain("verdeeld");
});

test("FA22: het handvat op de lange of de korte zijde van de lege middenbak; wisselen houdt de uitsteek; uitzetten houdt de vakken", async ({ page }) => {
  test.setTimeout(120_000);
  await legeMiddenbak(page);
  const e = eigenschappen(page);
  const schakel = e.locator("[data-ob-handvat]");
  const lang = e.locator('[data-ob-handvat-kant="lang"]');
  const kort = e.locator('[data-ob-handvat-kant="kort"]');
  await expect(schakel).toHaveAttribute("aria-checked", "false");
  await expect(lang).toHaveText("Op de lange zijde");
  // standaard: de lange zijde, met twee gelijke vakken
  await schakel.click();
  await expect(schakel).toHaveAttribute("aria-checked", "true");
  await expect(lang).toHaveAttribute("aria-pressed", "true");
  await expect(paneel(page).locator("svg.diagram text")).toHaveCount(2);
  for (const [, z] of await vakken(page)) expect(z).toBeGreaterThan(145);
  const uitsteek = e.locator("#ob-uitsteek");
  await uitsteek.fill("60");
  await uitsteek.press("Tab");
  await e.locator("[data-ob-handvat]").scrollIntoViewIfNeeded();
  await foto(page, "beeld-handvat-kant");
  await kort.click();
  await expect(kort).toHaveAttribute("aria-pressed", "true");
  await expect(lang).toHaveAttribute("aria-pressed", "false");
  await expect(uitsteek).toHaveValue("60");
  for (const [x] of await vakken(page)) expect(x).toBeGreaterThan(50);
  await foto(page, "beeld-handvat-kant-kort");
  await ongedaan(page).click();
  await expect(lang).toHaveAttribute("aria-pressed", "true");
  await schakel.click();
  await expect(schakel).toHaveAttribute("aria-checked", "false");
  await expect(lang).toHaveAttribute("aria-pressed", "false");
  await expect(paneel(page).locator("svg.diagram text")).toHaveCount(2);
});

test("FA22, OB6: past de inhoud niet in het gedraaide vak, dan vraagt de app eerst", async ({ page }) => {
  test.setTimeout(120_000);
  await legeMiddenbak(page);
  // een klep op de lege middenbak (van boven geklikt)
  const werkbalk = page.getByRole("toolbar", { name: "Werkbalk" });
  await werkbalk.getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(500);
  await page.locator('[data-gereedschap="klep"]').click();
  const punt = await page.getByTestId("weergave3d").evaluate((h) => (h as HTMLElement & { puntOpScherm(p: [number, number, number]): { x: number; y: number } }).puntOpScherm([0, 70, 0]));
  await page.mouse.move(punt.x, punt.y);
  await page.mouse.click(punt.x, punt.y);
  await expect(page.locator('[data-opbouw-boom] [data-opbouw="dek"]')).toHaveCount(1);
  const e = eigenschappen(page);
  const vraag = e.locator("[data-ob-handvat-vraag]");
  const lang = e.locator('[data-ob-handvat-kant="lang"]');
  await lang.click();
  await expect(vraag).toContainText("De vakken draaien?");
  await expect(vraag).toContainText("vervalt: wat in rij 1, vak 1 zit.");
  await foto(page, "beeld-handvat-vraag");
  // annuleren: er verandert niets
  await vraag.locator("[data-ob-handvat-nee]").click();
  await expect(vraag).toHaveCount(0);
  await expect(lang).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-opbouw-boom] [data-opbouw="dek"]')).toHaveCount(1);
  await lang.click();
  await vraag.locator("[data-ob-handvat-ja]").click();
  await expect(lang).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-opbouw-boom] [data-opbouw="dek"]')).toHaveCount(0);
  // één stap Ongedaan maken: de klep is terug
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw-boom] [data-opbouw="dek"]')).toHaveCount(1);
});

test("FA22: met een handvat een andere indeling kiezen in het paneel Vakken: het handvat draait mee", async ({ page }) => {
  test.setTimeout(120_000);
  await legeMiddenbak(page);
  const e = eigenschappen(page);
  await e.locator("[data-ob-handvat]").click();
  for (const [aantal, kaart] of [["2", '[data-variant="rijen 1 + 1"]'], ["2", '[data-variant="rijen 2"]'], ["4", '[data-variant="rijen 2 + 2"]']] as const) {
    await page.locator("#aantal-vakken").fill(aantal);
    await paneel(page).locator(kaart).first().click();
    await expect(paneel(page).locator("svg.diagram text")).toHaveCount(Number(aantal));
    await expect(e.locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "true");
  }
  await foto(page, "beeld-handvat-vakken");
});
