// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap D, de rest (besluiten V581–V584): de punten in de
// bediening en 3D die na het gebruik van de draaiende app nog open stonden, elk nagespeeld in de app.
// Schermbeelden van de draaiende app in docs/0.9.6/scherm/ (1280 × 800, deviceScaleFactor 1).
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster, zorgVoorVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  blokMaat: (id: string) => number[] | null;
  blokMidden: (id: string) => [number, number, number] | null;
  blokIds: () => string[];
  greepInBeeld: () => boolean;
  puntOpScherm: (p: [number, number, number]) => { x: number; y: number };
  kaderInfo: () => { midden: [number, number, number]; straal: number; doel: [number, number, number] };
};
const MAP = "test-results/docs/0.9.6/scherm";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });
test.beforeAll(() => mkdirSync(MAP, { recursive: true }));
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
const ids = (page: Page) => doek(page).evaluate((h) => (h as Doek).blokIds());
const basis = (page: Page, naam: string) => page.locator(`[data-basis="${naam}"]`);
const werkRomp = (page: Page, romp: string) => page.locator(`[data-werk-romp="${romp}"]`);
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);
const celpad = (page: Page) => page.locator("[data-celpad]");
const kader = (page: Page) => doek(page).evaluate((h) => (h as Doek).kaderInfo());
const midden = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);

const opbouw = async (page: Page) => {
  if (!(await page.locator("[data-opbouw]").count())) await toonVenster(page, "Opbouw");
};
async function foto(page: Page, naam: string) {
  await page.mouse.move(640, 792);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}
async function puntVan(page: Page, id: string, dy = 0): Promise<{ x: number; y: number }> {
  const p = await doek(page).evaluate(
    (h, [id, dy]) => {
      const d = h as Doek;
      const m = d.blokMidden(id as string);
      return m ? d.puntOpScherm([m[0], m[1] + (dy as number), m[2]]) : null;
    },
    [id, dy] as const,
  );
  expect(p, id).not.toBeNull();
  return p!;
}
async function klikOpBlok(page: Page, id: string, dy = 0) {
  const p = await puntVan(page, id, dy);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}
async function schuif(page: Page, kiezer: string, v: number) {
  await page.locator(kiezer).evaluate((el, v) => {
    const i = el as HTMLInputElement;
    i.value = String(v);
    i.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
}
const schuifNamen = (page: Page) => page.locator("[data-beweging]").evaluateAll((l) => l.map((e) => e.getAttribute("aria-label") ?? ""));

async function ladetoren(page: Page, links: number, rechts: number) {
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "ladetoren").click();
  await expect(page.locator("[data-werk-romp]")).toHaveCount(2);
  const erbij = page.locator("[data-eg-lade-erbij]");
  for (const [i, n] of [links, rechts].entries()) {
    await page.locator("[data-werk-romp]").nth(i).click();
    for (let k = 1; k <= n; k++) {
      await erbij.click();
      await expect(page.locator("[data-eg-lades]")).toHaveAttribute("data-eg-lades", String(k));
    }
  }
}

test("ladetoren: de schuiven van Open en dicht noemen de romp en er is een schuif per romp; de lade onderin krijgt een knop en staat in Opbouw; Sluiting en de groepen zonder ruwe paden", async ({ page }) => {
  test.setTimeout(300_000);
  await ladetoren(page, 2, 1);
  // de lade onderin het middendeel aan
  await page.locator("[data-kruimel-wortel]").click();
  await page.locator("[data-eg-ladetoren-lade]").check();
  await expect.poll(() => blok(page, "NLB")).toBe(true);
  // Open en dicht: elke lade met de naam van haar romp, geen "Lade 2" zonder "Lade 1", en een schuif per romp
  await openDicht(page);
  const namen = await schuifNamen(page);
  expect(namen.filter((n) => /^Romp links · Lade/.test(n)).length).toBe(2);
  expect(namen.filter((n) => /^Romp rechts · Lade/.test(n)).length).toBe(1);
  expect(namen).toContain("Romp links");
  expect(namen).toContain("Romp rechts");
  expect(namen).toContain("Lade onderin");
  expect(namen.every((n) => !/~|romp(Links|Rechts)/.test(n))).toBe(true);
  for (const n of namen.filter((x) => /Lade \d/.test(x) && /Romp links/.test(x))) expect(namen.some((x) => x === n.replace(/Lade \d+/, "Lade 1"))).toBe(true);
  // de schuif van één romp: alleen die romp draait open
  const x0 = (await midden(page, "A"))!;
  const r0 = (await midden(page, "rompRechts~A"))!;
  await schuif(page, '[data-beweging][aria-label="Romp rechts"]', 1);
  await page.waitForTimeout(300);
  const x1 = (await midden(page, "A"))!;
  const r1 = (await midden(page, "rompRechts~A"))!;
  expect(Math.hypot(x1[0] - x0[0], x1[2] - x0[2])).toBeLessThan(0.01);
  expect(Math.hypot(r1[0] - r0[0], r1[2] - r0[2])).toBeGreaterThan(10);
  await foto(page, "rest-ladetoren-1-schuif-per-romp");
  await schuif(page, "[data-open-dicht-schuif]", 1);
  await page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
  // de lade onderin: Knop (Eigenschappen) → het blok van de knop, de lade ligt 9,5 terug; Opbouw toont haar
  const voor =  (await midden(page, "NLV2"))!;
  await page.locator('[data-midden-greep="knop"]').click();
  await expect.poll(() => blok(page, "knop.NLV2")).toBe(true);
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Greep/);
  const na =  (await midden(page, "NLV2"))!;
  expect(Math.abs(Math.hypot(na[0] - voor[0], na[2] - voor[2]) - 9.5)).toBeLessThan(0.05);
  await opbouw(page);
  await expect(page.locator('[data-opbouw="middenLade"]')).toContainText(/knop/i);
  // Greep (G) op de lade onderin zelf: terug naar het lusje (de klik werkt)
  await gereedschap(page, "greep").click();
  await klikOpBlok(page, "NLV2");
  await expect.poll(() => blok(page, "knop.NLV2")).toBe(false);
  await expect(page.locator('[data-opbouw="middenLade"]')).toContainText(/lusje/i);
  // Greep naast alles: een melding met reden en remedie (er gebeurde niets)
  await gereedschap(page, "kiezen").click();
  await foto(page, "rest-ladetoren-2-lade-onderin");
  // Eigenschappen: de groep van de maten heet naar de romp, niet "Bak binnen"; Sluiting zonder ruwe paden
  const groepen = await page.locator("[data-groepnaam]").allTextContents();
  expect(groepen.some((g) => /^Romp/.test(g))).toBe(true);
  expect(groepen.every((g) => !/^Bak binnen/.test(g))).toBe(true);
  const lusjes = await page.locator("[data-lusje]").evaluateAll((l) => l.map((e) => (e.closest("li, .rij, label, div") as HTMLElement).innerText));
  for (const tekst of lusjes) expect(tekst).not.toMatch(/~|romp(Links|Rechts)/);
  // de labels van Basisdoos zijn niet afgekapt
  for (const id of ["ladetoren-dm", "ladetoren-ladevak"]) {
    const afgekapt = await page.locator(`label[for="${id}"]`).evaluate((l) => l.scrollWidth > l.clientWidth + 1);
    expect(afgekapt, id).toBe(false);
  }
});

test("ladetoren, V623, LT5: lusjes van meer lengten staan elk in de stuklijst, met de fronten waar zij bij horen", async ({ page }) => {
  test.setTimeout(150_000);
  const fouten: string[] = [];
  page.on("pageerror", (e) => fouten.push(e.message));
  await ladetoren(page, 5, 1);
  await toonVenster(page, "Stuklijst");
  // (dezelfde code met een andere lengte: elke regel heeft haar eigen sleutel in de lijst)
  const lusjes = page.locator('[data-testid="band"] li', { hasText: "LV" });
  await expect.poll(() => lusjes.count()).toBeGreaterThan(1);
  const regels = await lusjes.allTextContents();
  expect(new Set(regels.map((r) => r.replace(/^.*× (?=[\d,]+ × 6$)/, ""))).size).toBe(regels.length);
  for (const r of regels) expect(r).toMatch(/ \(LV\d*R?(, LV\d*R?)*\): \d+× [\d,]+ × 6$/);
  expect(fouten).toEqual([]);
});

test("ladetoren: Kiezen op een lade van de rechter romp kiest haar cel en de maatlijnen staan bij die lade; Alleen deze en een rompwissel passen het beeld aan; Maten tonen op de gekozen romp", async ({ page }) => {
  test.setTimeout(300_000);
  await ladetoren(page, 2, 2);
  await openDicht(page);
  await schuif(page, "[data-open-dicht-schuif]", 1);
  await page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
  await page.waitForTimeout(300);
  // Kiezen (V): een klik op het front van de bovenste lade van de rechter romp
  await gereedschap(page, "kiezen").click();
  const fronten = (await ids(page)).filter((id) => /^rompRechts~LV\d+(\.\d+)?a$/.test(id));
  expect(fronten.length).toBe(2);
  const hoog = await doek(page).evaluate((h, lijst) => lijst.map((id) => [id, (h as Doek).blokMidden(id)![1]] as const).sort((a, b) => b[1] - a[1])[0]![0], fronten);
  // (naast het lusje, dat midden op het front hangt en een sleepgreep is)
  await klikOpBlok(page, hoog, 6);
  await expect(celpad(page)).toHaveAttribute("data-celpad", /^rompRechts~0\.0\.1$/);
  await expect(werkRomp(page, "rompRechts")).toHaveAttribute("aria-pressed", "true");
  // de maatlijnen van de cel liggen bij de lade (zij zweefden op de plaats van de dichte stand)
  const p = await puntVan(page, hoog);
  await expect(page.locator(".statusbalk [data-gekozen]")).toContainText("niveau 2");
  // de onderste lade: de cel volgt de klik (zij bleef op de vorige cel)
  const laag = fronten.find((id) => id !== hoog)!;
  await klikOpBlok(page, laag, 6);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "rompRechts~0.0.0");
  await klikOpBlok(page, hoog, 6);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "rompRechts~0.0.1");
  const lijn = await page.locator('[data-maatlijn="cel.lengte"] line').first().evaluate((l) => ({ x: (Number(l.getAttribute("x1")) + Number(l.getAttribute("x2"))) / 2, y: (Number(l.getAttribute("y1")) + Number(l.getAttribute("y2"))) / 2 }));
  const vak = (await doek(page).boundingBox())!;
  expect(Math.hypot(lijn.x + vak.x - p.x, lijn.y + vak.y - p.y)).toBeLessThan(140);
  await foto(page, "rest-ladetoren-3-kiezen-lade-rechts");
  // Alleen deze: het beeld past zich aan de romp aan (de straal van het kader wordt kleiner, het doel verschuift)
  const heel = await kader(page);
  await page.locator("[data-alleen-romp]").first().click();
  await expect.poll(async () => (await kader(page)).straal).toBeLessThan(heel.straal * 0.9);
  const rechts = await kader(page);
  // een rompwissel: het beeld gaat mee naar de andere romp
  await page.locator("[data-werk-romp]").first().click();
  await expect.poll(async () => Math.hypot(...(await kader(page)).doel.map((v, i) => v - rechts.doel[i]!))).toBeGreaterThan(20);
  await foto(page, "rest-ladetoren-4-alleen-deze");
  await page.locator("[data-alleen-romp]").first().click();
  await expect.poll(async () => (await kader(page)).straal).toBeGreaterThan(rechts.straal * 1.05);
});

test("toren: het deksel gaat zichtbaar omhoog met Open – dicht; de klep op de bovenste bak heeft een eigen schuif; een keuze die TO2 breekt is geweigerd onder de keuze; de kant van de lade spiegelt met de scharnierhoek", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "toren").click();
  await expect.poll(() => blok(page, "L5A")).toBe(true);
  const bakken = page.getByTestId("bakkentoren");
  await bakken.getByRole("radio", { name: "Deksel" }).check();
  // een lade in bak 1 en een klep op de bovenste bak
  await werkRomp(page, "laag1").click();
  await gereedschap(page, "lade").click();
  await klikOpBlok(page, "L1A", 3);
  await expect(celpad(page)).toHaveAttribute("data-celpad", /0\.0\.0$/);
  await werkRomp(page, "laag5").click();
  await gereedschap(page, "klep").click();
  await klikOpBlok(page, "L5A", 3);
  await gereedschap(page, "kiezen").click();
  // Open en dicht: Deksel, de klep met een eigen schuif, de lade zonder nummer (er is er één)
  await openDicht(page);
  const namen = await schuifNamen(page);
  expect(namen.some((n) => /Klep/.test(n))).toBe(true);
  expect(namen.some((n) => /Lade 2/.test(n))).toBe(false);
  expect(namen.every((n) => !/~/.test(n))).toBe(true);
  // de schuif Open – dicht: bij 0,1 is het deksel een stuk omhoog (het sprong in één keer af), de helft nog dicht
  const dekselId = (await ids(page)).find((id) => id === "KA");
  expect(dekselId).toBeTruthy();
  const d0 = (await midden(page, dekselId!))!;
  const b0 = (await midden(page, "WB1"))!;
  await schuif(page, "[data-open-dicht-schuif]", 0.1);
  await page.waitForTimeout(300);
  const d1 = (await midden(page, dekselId!))!;
  const b1 = (await midden(page, "WB1"))!;
  expect(d1[1] - d0[1]).toBeGreaterThan(5);
  expect(Math.hypot(b1[0] - b0[0], b1[2] - b0[2])).toBeLessThan(0.01);
  await schuif(page, "[data-open-dicht-schuif]", 0.2);
  await page.waitForTimeout(300);
  const d2 = (await midden(page, dekselId!))!;
  expect(d2[1]).toBeGreaterThan(d1[1] + 5);
  await foto(page, "rest-toren-1-deksel-omhoog");
  await schuif(page, "[data-open-dicht-schuif]", 0);
  await page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
  // TO2, MR22: Dak kiezen met een klep op de bovenste bak: geweigerd, de reden onder de keuze, het ontwerp blijft
  await page.locator("[data-kruimel-wortel]").click();
  const stap = await ongedaan(page).getAttribute("data-tip");
  await bakken.getByRole("radio", { name: "Dak" }).click();
  const fout = page.locator('[data-toren-keuze-fout="bovenkant"]');
  await expect(fout).toContainText("Het dak ligt te dicht boven de bak.");
  await expect(fout).toContainText("bak 5");
  await expect(bakken.getByRole("radio", { name: "Deksel" })).toBeChecked();
  expect(await ongedaan(page).getAttribute("data-tip")).toBe(stap);
  // de helft van bak 1 (met de lade) naar B: geweigerd onder de lagen
  await bakken.locator('[data-laag="1"] .helften button', { hasText: "B" }).click();
  await expect(page.locator('[data-toren-keuze-fout="helft"]')).toContainText("Een lade kan alleen in de onderste bak van de vaste helft.");
  // de labels van de groep Bakken zijn niet afgekapt ("Totale hoogt…", "Speling deks…")
  for (const id of ["H", "bt-sd", "v"]) {
    const label = page.locator(`label[for="${id}"]`);
    if (await label.count()) expect(await label.first().evaluate((l) => l.scrollWidth > l.clientWidth + 1), id).toBe(false);
  }
  await foto(page, "rest-toren-2-keuze-geweigerd");
  // TO1: scharnierhoek Voor: de lade schuift naar achteren uit; de chip van haar kant zegt Achter
  await opbouw(page);
  await werkRomp(page, "laag1").click();
  await page.locator('[data-opbouw="lade"]').first().click();
  await expect(page.locator('[data-opbouw="lade"]').first()).toContainText(/voor/i);
  await page.locator("[data-kruimel-wortel]").click();
  await bakken.getByRole("radio", { name: "Voor" }).check();
  await werkRomp(page, "laag1").click();
  await page.locator('[data-opbouw="lade"]').first().click();
  await expect(page.locator('[data-opbouw="lade"]').first()).toContainText(/achter/i);
  await foto(page, "rest-toren-3-scharnierhoek-voor");
});

test("zwenkniveaus: de hoogte van de zwenkbakken heeft een grens naar boven (geweigerd onder het veld, met de grens); Ctrl+Z op een schuif maakt de laatste stap ongedaan en verandert geen maat; Esc bij meer rompen", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "zwenk").click();
  await expect.poll(() => blok(page, "zwenkLinks~A")).toBe(true);
  // hb 500: geweigerd onder het veld met de grens; het veld toont weer 40
  const hb = page.locator("#zwenk-hb");
  await hb.fill("500");
  await hb.press("Enter");
  const fout = page.locator("#zwenk-hb").locator("xpath=following::*[@role='alert'][1]");
  await expect(fout).toContainText(/hoger dan hij lang is \(ten hoogste \d+(,\d)? mm\)/);
  await expect(fout).toContainText("Maak de bakken lager");
  // het veld houdt de geweigerde waarde vast tot je het verlaat; daarna toont het weer de waarde van het ontwerp
  await hb.press("Escape");
  await page.locator("#zwenk-splitpen").focus();
  await expect(hb).toHaveValue("40");
  // de labels zijn niet afgekapt
  for (const id of ["zwenk-hb", "zwenk-splitpen"]) expect(await page.locator(`label[for="${id}"]`).evaluate((l) => l.scrollWidth > l.clientWidth + 1), id).toBe(false);
  await foto(page, "rest-zwenk-1-hoogte-grens");
  // de hoogte van de doos typen (+ 10), dan een schuif van Open en dicht slepen en Ctrl+Z: de hoogte is weer de oude
  // (de browser haalde het laatste getypte teken weg: 60 werd 6, als nieuwe stap)
  const hi = page.locator("#Hi");
  const oud = await hi.inputValue();
  const nieuw = String(Number(oud.replace(",", ".")) + 10);
  await hi.fill(nieuw);
  await hi.press("Enter");
  await expect(hi).toHaveValue(nieuw);
  const stap = await ongedaan(page).getAttribute("data-tip");
  await openDicht(page);
  const s = page.locator("[data-open-dicht-schuif]");
  const vak = (await s.boundingBox())!;
  await page.mouse.move(vak.x + 4, vak.y + vak.height / 2);
  await page.mouse.down();
  await page.mouse.move(vak.x + vak.width * 0.6, vak.y + vak.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(s).toBeFocused();
  await page.keyboard.press("Control+z");
  await expect(hi).toHaveValue(oud);
  expect(await ongedaan(page).getAttribute("data-tip")).not.toBe(stap);
  await page.keyboard.press("Control+y");
  await expect(hi).toHaveValue(nieuw);
  expect(await ongedaan(page).getAttribute("data-tip")).toBe(stap);
  await page.keyboard.press("Control+z");
  await expect(hi).toHaveValue(oud);
  // Esc bij meer rompen legt het gereedschap weg, ook met de focus op de schuif
  await gereedschap(page, "inzet").click();
  await s.focus();
  await page.keyboard.press("Escape");
  await expect(gereedschap(page, "kiezen")).toHaveAttribute("aria-pressed", "true");
});

test("één romp (G22): Esc legt Lade niet weg (zoals 0.9.5), wel Bak; de hulptekst van de gum is de oude", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "leeg");
  await gereedschap(page, "lade").click();
  await page.keyboard.press("Escape");
  await expect(gereedschap(page, "lade")).toHaveAttribute("aria-pressed", "true");
  await gereedschap(page, "bak").click();
  await page.keyboard.press("Escape");
  await expect(gereedschap(page, "kiezen")).toHaveAttribute("aria-pressed", "true");
  await gereedschap(page, "gum").click();
  await expect(page.locator("[data-hulp]")).toHaveText("Klik op een vlak: niet bekleden");
  // bij meer rompen noemt de hulptekst de module
  await gereedschap(page, "kiezen").click();
  await basis(page, "toren").click();
  await expect.poll(() => blok(page, "L5A")).toBe(true);
  await gereedschap(page, "gum").click();
  await expect(page.locator("[data-hulp]")).toContainText("weghalen");
});

test("V621, DK7: een doos met één romp en een cel die niet bereikbaar is: de melding staat ook in het venster Meldingen, met de remedie", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "leeg");
  await zorgVoorVenster(page, "Meldingen");
  await expect(page.locator("[data-kernmelding]")).toHaveCount(0);
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "onbereikbaar.boxbuilder", mimeType: "application/json", buffer: readFileSync("tests/fixtures/0.9.6/een-romp-onbereikbaar.boxbuilder") });
  await expect(page.locator("[data-meldingen] [data-kernmelding]")).toHaveText(["Deze cel is niet bereikbaar (vak 4, niveau 1): er ligt een vast dek op. Maak een lade of een deurtje, of kies een dekseltje of een klep."]);
  await foto(page, "een-romp-niet-bereikbaar");
});
