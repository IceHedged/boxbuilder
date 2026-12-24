// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap D (W16, MT56): de bediening van de drie nieuwe basissen
// (27.31: TO1–TO2, ZN1–ZN4, LO1–LO3) en van meer rompen (RP1, RP6; besluiten V574–V576). Per basis: kiezen (met de
// melding van het wisselen), een maat veranderen, een romp kiezen, er iets in zetten en een weigering uitlokken (met
// reden en remedie). Daarna Ongedaan maken. De botsingscontrole (KB5) loopt in de worker: de melding noemt de twee delen.
// Schermbeelden van de draaiende app in docs/0.9.6/scherm/ (1280 × 800, deviceScaleFactor 1).
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster, zorgVoorVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  blokMaat: (id: string) => number[] | null;
  blokMidden: (id: string) => [number, number, number] | null;
  puntOpScherm: (p: [number, number, number]) => { x: number; y: number };
};
const MAP = "docs/0.9.6/scherm";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
const maat = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id), id);
const r1 = (x: number) => Math.round(x * 10) / 10;
const basis = (page: Page, naam: string) => page.locator(`[data-basis="${naam}"]`);
const groep = (page: Page, naam: string) => page.locator(`section[data-eg="${naam}"]`);
const werkRomp = (page: Page, romp: string) => page.locator(`[data-werk-romp="${romp}"]`);
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);

async function foto(page: Page, naam: string) {
  await page.mouse.move(640, 420);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}

/** Een klik op het midden van het blok `id` in 3D (de cel onder de muis, in de romp waarin gewerkt wordt). */
async function klikOpBlok(page: Page, id: string) {
  const p = await doek(page).evaluate((h, id) => {
    const d = h as Doek;
    const m = d.blokMidden(id);
    return m ? d.puntOpScherm(m) : null;
  }, id);
  expect(p, id).not.toBeNull();
  await page.mouse.move(p!.x, p!.y);
  await page.mouse.click(p!.x, p!.y);
}
/** Een klik op een punt van het model (mm, de dichte stand). */
async function klikOpPunt(page: Page, punt: [number, number, number]) {
  const p = await doek(page).evaluate((h, q) => (h as Doek).puntOpScherm(q), punt);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}
async function bovenaanzicht(page: Page) {
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
}

test("TO1, TO2, RP1, RP6: Toren kiezen → n = 3 → Bak 2 → een inzet erin → een klep en een lade worden geweigerd → Ongedaan maken", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  // (a) V574: zes chips; Toren kiezen: de melding van RP6 (`basisMaat`) noemt de maten die hun standaard kregen
  await expect(page.locator("[data-basis]")).toHaveCount(6);
  await basis(page, "toren").click();
  await expect(basis(page, "toren")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-basis-melding]")).toHaveText("De basis is gewisseld: deze maten kregen hun standaard: Bak buiten Ab, Bak buiten Db, aantal, Inhoud hoogte H.");
  // de toren staat er: vijf bakken, elk een romp (RP1); de chips "Werken in" en een knoop per romp in Opbouw
  await expect.poll(() => blok(page, "L5A")).toBe(true);
  await expect(page.locator("[data-werk-romp]")).toHaveCount(5);
  await expect(page.locator('[data-opbouw="romp"]')).toHaveCount(5);
  await expect(page.locator("[data-kernmelding]")).toHaveCount(0);
  await foto(page, "toren-1-gekozen");

  // (b) TO1: de invoer van H17.2 in de groep Bakken (niet Li, Wi en Hi): n = 3
  await expect(page.locator("#Li")).toHaveCount(0);
  const n = groep(page, "bakken").locator("#n");
  await expect(n).toHaveValue("5");
  await n.fill("3");
  await n.blur();
  await expect(page.locator("[data-werk-romp]")).toHaveCount(3);
  await expect.poll(() => blok(page, "L4A")).toBe(false);
  expect(await blok(page, "L3A")).toBe(true);
  // H17.3: dezelfde hoogte H = 160, dus hogere bakken
  await expect(groep(page, "bakken").locator("#hb")).not.toHaveValue("30");
  await foto(page, "toren-2-drie-bakken");

  // (c) RP1: Bak 2 kiezen: in de optiezone, in Opbouw en in Eigenschappen › Basisdoos is zij de romp waarin gewerkt wordt
  await werkRomp(page, "laag2").click();
  await expect(werkRomp(page, "laag2")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-opbouw="romp"][data-opbouw-pad="laag2~"]')).toHaveAttribute("aria-pressed", "true");
  await expect(groep(page, "basisdoos").locator('[data-romp="laag2"]')).toHaveAttribute("aria-pressed", "true");
  // "Alleen deze": de andere bakken, de wanden en het dak uit beeld
  await page.locator("[data-alleen-romp]").click();
  await expect.poll(() => blok(page, "L3A")).toBe(false);
  expect([await blok(page, "L2A"), await blok(page, "WA1")]).toEqual([true, false]);
  await foto(page, "toren-3-alleen-bak-2");
  await page.locator("[data-alleen-romp]").click();
  await expect.poll(() => blok(page, "WA1")).toBe(true);
  // er iets in zetten: Inzet (I) → klik boven op de toren (het dak): de inzet komt in bak 2, de romp waarin gewerkt wordt
  // (de bakken liggen boven elkaar; niet in bak 3 onder het dak en niet in bak 1)
  await gereedschap(page, "inzet").click();
  await klikOpPunt(page, [20, 160, -10]);
  await expect(page.locator("[data-celpad]")).toHaveAttribute("data-celpad", "laag2~0.0.0");
  await expect(page.locator('[data-opbouw="inzet"][data-opbouw-pad="laag2~0.0.0"]')).toHaveCount(1);
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(1);
  await foto(page, "toren-4-inzet-in-bak-2");

  // RP6: met inhoud in bak 2 is een andere basis grijs: `basisRompen` met reden en remedie
  await expect(basis(page, "bak")).toHaveAttribute("aria-disabled", "true");
  await expect(basis(page, "bak")).toHaveAttribute("data-tip", "De andere bakken hebben nog inhoud. Maak ze eerst leeg.");
  await basis(page, "bak").hover();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${MAP}/toren-5-basis-grijs.png` });

  // (d) TO2: een klep in bak 2 onder het dak: de chip is grijs met reden en remedie; er verandert niets
  await gereedschap(page, "klep").click();
  const klep = page.locator('[data-klep="klep"]');
  await expect(klep).toHaveAttribute("aria-disabled", "true");
  await expect(klep).toHaveAttribute("data-tip", "Het dak ligt te dicht boven de bak. Kies een deksel in plaats van een dak.");
  // TO2: een lade kan alleen in de onderste bak: Lade (L) → klik op de toren: de weigering bij de muis
  // (bak 3 gekozen in Opbouw: het gereedschap werkt nu daar)
  await page.locator('[data-opbouw="romp"][data-opbouw-pad="laag3~"]').click();
  await expect(werkRomp(page, "laag3")).toHaveAttribute("aria-pressed", "true");
  await gereedschap(page, "lade").click();
  await klikOpPunt(page, [20, 160, -10]);
  await expect(page.locator("[data-weigering]")).toHaveText("Een lade kan alleen in de onderste bak van de vaste helft. Zet de lade in bak 1 en bak 1 in helft A.");
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(0);
  await page.screenshot({ path: `${MAP}/toren-6-weigering-lade.png` });

  // MT56: Ongedaan maken: de inzet weg, weer vijf bakken, weer de lege bak
  await gereedschap(page, "kiezen").click();
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(0);
  await ongedaan(page).click();
  await expect(page.locator("[data-werk-romp]")).toHaveCount(5);
  await ongedaan(page).click();
  await expect(basis(page, "bak")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-werk-romp]")).toHaveCount(0);
  await expect(page.locator("#Li")).toHaveValue("200");
});

/** Een bestand van tests/fixtures openen via Openen (zoals een bestand van de gebruiker). */
async function open(page: Page, pad: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: pad.split("/").pop()!, mimeType: "application/json", buffer: readFileSync(pad) });
}

test("ZN1–ZN4, RP1, RP6: Zwenkniveaus kiezen → hb 50 → Zwenkbak links → een lade wordt geweigerd → een inzet erin → Ongedaan maken", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  // (a) RP6: de melding van het wisselen; drie rompen (de doos en twee zwenkbakken)
  await basis(page, "zwenk").click();
  await expect(basis(page, "zwenk")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-basis-melding]")).toHaveText("De basis is gewisseld: deze maten kregen hun standaard: Hoogte zwenkbakken, Doorsnee splitpen.");
  await expect(page.locator("[data-werk-romp]")).toHaveText(["Doos", "Zwenkbak links", "Zwenkbak rechts"]);
  await expect.poll(() => blok(page, "zwenkLinks~A")).toBe(true);
  // de maten van de doos (Li, Wi, Hi) blijven; de buitenmaat telt de armen (ZN3)
  await expect(page.locator("#Li")).toHaveValue("200");
  await foto(page, "zwenk-1-gekozen");

  // (b) ZN1: de hoogte van de zwenkbakken (standaard 40) en de doorsnee van de splitpen (4)
  const hb = page.locator("#zwenk-hb");
  await expect(hb).toHaveValue("40");
  await expect(page.locator("#zwenk-splitpen")).toHaveValue("4");
  const wand = async () => r1((await maat(page, "zwenkLinks~C1"))![1]!);
  const voor = await wand();
  await hb.fill("50");
  await hb.blur();
  await expect.poll(wand).toBe(voor + 10);
  // ZN2: een zwenkbak lager dan de arm vraagt: geweigerd, met reden en remedie onder het veld; er verandert niets
  await hb.fill("10");
  await hb.blur();
  const alarm = groep(page, "basisdoos").getByRole("alert");
  await expect(alarm).toContainText("Maak");
  const tekstHb = (await alarm.innerText()).trim();
  expect(await wand()).toBe(voor + 10);
  await foto(page, "zwenk-2-weigering-hoogte");

  // (c) RP1: Zwenkbak links kiezen (Eigenschappen › Basisdoos › Werken in); de groep Vakken is die van de zwenkbak
  await page.locator('[data-romp="zwenkLinks"]').click();
  await expect(werkRomp(page, "zwenkLinks")).toHaveAttribute("aria-pressed", "true");
  // (d) ZN2 (V580): Lade (L) → klik in de zwenkbak (van boven; de doos staat open): op de voorwand draaien de armen: de
  // lade komt in de eerste wand die mag (rechts); de kant Voor is grijs met de reden en de remedie van ZN2
  await bovenaanzicht(page);
  await page.waitForTimeout(700);
  await gereedschap(page, "lade").click();
  await klikOpBlok(page, "zwenkLinks~A");
  await expect(page.locator("[data-weigering]")).toHaveCount(0);
  await expect(page.locator('[data-eg-lade-kant="rechts"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-eg-lade-kant="voor"]')).toHaveAttribute("data-tip", "Op deze wand draaien de armen. Kies de linker- of de rechterwand.");
  await page.screenshot({ path: `${MAP}/zwenk-3-lade-zijwand.png` });
  await page.keyboard.press("Control+z");
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(0);
  // er iets in zetten: Inzet (I) → klik in de zwenkbak links: de inzet staat in die bak (niet in de doos eronder)
  await gereedschap(page, "inzet").click();
  await klikOpBlok(page, "zwenkLinks~A");
  await expect(page.locator("[data-celpad]")).toHaveAttribute("data-celpad", "zwenkLinks~0.0.0");
  await toonVenster(page, "Opbouw");
  await expect(page.locator('[data-opbouw="inzet"][data-opbouw-pad="zwenkLinks~0.0.0"]')).toHaveCount(1);
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(1);
  await expect(page.locator('[data-opbouw="romp"]')).toHaveCount(3);
  await gereedschap(page, "kiezen").click();
  await foto(page, "zwenk-4-inzet-in-zwenkbak");
  // ZN2: de doos eronder: een klep kan niet langs de open zwenkbak: grijs met reden en remedie
  await werkRomp(page, "bak").click();
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.0"]').click();
  await gereedschap(page, "klep").click();
  await expect(page.locator('[data-klep="klep"]')).toHaveAttribute("data-tip", "De open zwenkbak ligt over dit vak: een klep, een dekseltje, een plateau of een valse bodem kan er niet langs. Kies een vak dat niet tegen de linker- of de rechterwand ligt, of een schuifdeksel naar links of rechts.");
  expect(tekstHb.length).toBeGreaterThan(20);

  // MT56: Ongedaan maken: de inzet weg, hb weer 40, weer de lege bak
  await gereedschap(page, "kiezen").click();
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(0);
  await ongedaan(page).click();
  await ongedaan(page).click();
  await expect(basis(page, "bak")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-werk-romp]")).toHaveCount(0);
});

test("LO1–LO3, RP1, RP6: Ladetoren kiezen → Dm 70 → Romp rechts → zes lades → de zevende en de dichte wand worden geweigerd → Ongedaan maken", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  // (a) RP6: de melding van het wisselen: de maten van één romp (LO1: Li 100, Hi 132)
  await basis(page, "ladetoren").click();
  await expect(basis(page, "ladetoren")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-basis-melding]")).toHaveText("De basis is gewisseld: deze maten kregen hun standaard: lengte, breedte, hoogte.");
  await expect(page.locator("[data-werk-romp]")).toHaveText(["Romp links", "Romp rechts"]);
  await expect(page.locator("#Li")).toHaveValue("100");
  await expect(page.locator("#Hi")).toHaveValue("132");
  await expect.poll(() => blok(page, "rompRechts~A")).toBe(true);
  await foto(page, "ladetoren-1-gekozen");

  // (b) LO1: de diepte van het middendeel Dm (standaard 60) → 70: de bodem van het middendeel is 70 diep
  const dm = page.locator("#ladetoren-dm");
  await expect(dm).toHaveValue("60");
  expect((await maat(page, "NB1"))!.map(r1)[2]).toBe(60);
  await dm.fill("70");
  await dm.blur();
  await expect.poll(async () => (await maat(page, "NB1"))!.map(r1)[2]).toBe(70);
  // LO1: de lade onderin het middendeel en de sluiting over de naad
  await expect(page.locator("[data-eg-ladetoren-lade]")).not.toBeChecked();
  await page.locator("[data-eg-ladetoren-lade]").check();
  await expect(page.locator("#ladetoren-ladevak")).toBeVisible();
  await page.locator("[data-eg-ladetoren-sluiting]").check();
  await expect(page.locator("[data-eg-ladetoren-sluiting]")).toBeChecked();

  // (c) RP1: Romp rechts kiezen; (b) LO3: het aantal lades via "Lade" en "Lade erboven" (elk één stap)
  await page.locator('[data-romp="rompRechts"]').click();
  await expect(werkRomp(page, "rompRechts")).toHaveAttribute("aria-pressed", "true");
  const rij = page.locator("[data-eg-lades]");
  const erbij = page.locator("[data-eg-lade-erbij]");
  await expect(rij).toHaveAttribute("data-eg-lades", "0");
  await expect(erbij).toHaveText("Lade");
  await erbij.click();
  await expect(rij).toHaveAttribute("data-eg-lades", "1");
  await expect(erbij).toHaveText("Lade erboven");
  for (let i = 2; i <= 6; i++) {
    await erbij.click();
    await expect(rij).toHaveAttribute("data-eg-lades", String(i));
  }
  // de lades staan in de romp rechts (niet in de romp links): zes lades in Opbouw en in 3D
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(6);
  await expect(page.locator('[data-opbouw="lade"][data-opbouw-pad^="rompRechts~"]')).toHaveCount(6);
  await expect(werkRomp(page, "rompRechts")).toHaveAttribute("aria-pressed", "true");
  // (d) LO3: de zevende past niet: grijs met reden en remedie
  await expect(erbij).toHaveAttribute("aria-disabled", "true");
  await expect(erbij).toHaveAttribute("data-tip", "De lade wordt te klein: ten minste 15 hoog en 30 breed. Maak het niveau hoger of het vak breder.");
  await foto(page, "ladetoren-2-zes-lades");
  // (d) LO2: de bovenste lade kiezen (Opbouw): de wand rechts is dicht bij de ladetoren: grijs met reden en remedie
  await page.locator('[data-opbouw="lade"][data-opbouw-pad="rompRechts~0.0.5"]').click();
  const rechts = groep(page, "lade").locator('[data-eg-lade-kant="rechts"]');
  await expect(rechts).toHaveAttribute("aria-disabled", "true");
  await expect(rechts).toHaveAttribute("data-tip", "Deze wand is dicht bij de ladetoren. Zet de lade aan de voorkant.");
  await toonVenster(page, "Opbouw");
  await rechts.hover();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${MAP}/ladetoren-3-weigering-wand.png` });
  // (d) LO1: de melding van de kern staat in het venster Meldingen (de sluiting wordt bewaard, nog niet gebouwd)
  await zorgVoorVenster(page, "Meldingen");
  if (process.env.KIJK) console.log("LT meldingen", await page.locator("[data-kernmelding]").allTextContents());
  await expect(page.locator("[data-kernmelding]")).toHaveText(["De sluiting met pen en lus over de naad staat in het ontwerp, maar wordt nog niet gebouwd (tekening, stuklijst en handleiding tonen de ladetoren zonder). Maak de sluiting zelf, of kies geen sluiting."]);
  await page.screenshot({ path: `${MAP}/ladetoren-4-melding.png` });
  await toonVenster(page, "Meldingen");
  await toonVenster(page, "Opbouw");

  // MT56: Ongedaan maken: elke lade één stap terug
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(5);
  for (let i = 0; i < 5; i++) await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(0);
  await expect(basis(page, "ladetoren")).toHaveAttribute("aria-pressed", "true");
});

test("KB5, RP4, V575, V576: een bestand met een valklep met een knop in een zwenkbak: de melding van de kern en de twee delen die botsen", async ({ page }) => {
  test.setTimeout(300_000);
  // tests/fixtures/0.9.6/zwenk-valklep-knop.boxbuilder: het voorbeeld Zwenkdoos met in de zwenkbak links een deurtje in de
  // buitenwand, het scharnier onder, met een knop (het gereedschap weigert dat: `zwenkDeurKnop`; uit een bestand: gemeld)
  await nieuwOntwerp(page, "modulair", "leeg");
  await open(page, "tests/fixtures/0.9.6/zwenk-valklep-knop.boxbuilder");
  await expect(basis(page, "zwenk")).toHaveAttribute("aria-pressed", "true");
  // de botsingscontrole loopt in de worker, na de rust: het aantal en de rekentijd staan op de chip Meldingen
  const chip = page.locator("[data-meldingen-chip]");
  await expect(chip).toHaveAttribute("data-botsingen", /^[1-9]/, { timeout: 60_000 });
  const ms = Number(await chip.getAttribute("data-botsing-ms"));
  expect(ms).toBeGreaterThan(0);
  // ruim binnen een seconde, en buiten het typen om (de worker): de invoer wacht er niet op
  expect(ms).toBeLessThan(1000);
  await zorgVoorVenster(page, "Meldingen");
  const venster = page.locator("[data-meldingen]");
  // (d) de melding van de kern uit het bestand, met reden en remedie
  await expect(venster.locator("[data-kernmelding]")).toHaveText(["De knop van een deurtje met het scharnier onder of boven in de wand van een zwenkbak (links) raakt de wand of de bodem als het deurtje opengaat. Kies een lipje, of een scharnier links of rechts."]);
  // (e) KB5: de twee delen die botsen, met hun romp, de diepte en de plaats in de beweging, en wat te doen
  const regel = venster.locator("[data-botsing]").first();
  await expect(regel).toContainText("botsen als de doos opengaat");
  await expect(regel).toContainText("Zwenkbak links");
  await expect(regel).toContainText("Verplaats of verwijder een van de twee, of kies een andere greep of scharnierkant.");
  await expect(venster.locator("[data-botsing]")).toHaveCount(3);
  await expect(regel).toHaveAttribute("data-botsing-b", "zwenkLinks~knop.DE1a");
  await expect(venster.locator('[data-botsing][data-botsing-a="zwenkLinks~A"]')).toHaveText("Zwenkbak links · Bodem zwenkbak (AZ) en Zwenkbak links · Knop botsen als de doos opengaat (2 mm, bij 57 % van de beweging). Verplaats of verwijder een van de twee, of kies een andere greep of scharnierkant.");
  await expect(venster.locator('[data-botsing][data-botsing-a="C1"]')).toContainText("Doos · Korte wand (C) en Zwenkbak links · Knop botsen");
  if (process.env.KIJK) console.log("KB5", await venster.locator("[data-botsing]").evaluateAll((l) => l.map((e) => [e.getAttribute("data-botsing-a"), e.getAttribute("data-botsing-b"), e.textContent?.trim()].join(" | "))), ms);
  await expect(venster.locator("[data-botsing-ms]")).toHaveText(`Botsingscontrole: ${ms} ms`);
  // een klik op de regel kiest de cel van het deel
  await regel.getByRole("button").click();
  await expect(page.locator("[data-celpad]")).toHaveAttribute("data-celpad", "zwenkLinks~0.0.0");
  await foto(page, "zwenk-5-botsing");

  // typen wordt niet trager: een maat veranderen terwijl de controle loopt; het veld en 3D volgen direct
  const hb = page.locator("#zwenk-hb");
  const t0 = Date.now();
  await hb.fill("44");
  await hb.blur();
  await expect(hb).toHaveValue("44");
  expect(Date.now() - t0).toBeLessThan(1500);
  // V575: vanaf hb 44 raakt de knop niets meer: de botsing verdwijnt uit de lijst (de regel van de kern blijft gemeld)
  await expect(chip).toHaveAttribute("data-botsingen", "0", { timeout: 60_000 });
  await expect(venster.locator("[data-botsing]")).toHaveCount(0);
  await expect(venster.locator("[data-kernmelding]")).toHaveCount(1);
});
