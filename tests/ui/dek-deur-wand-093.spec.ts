// Bouwplan 0.9, ronde 0.9.2 "dek, deur en wand" (versie 0.9.3), stap D (MT56): de bediening van H27.25. Elke nieuwe
// keuze: kiezen, de uitkomst in 3D (een blok, of het lint van de klepstop) en Ongedaan maken. Schermbeelden van de
// draaiende app in docs/0.9.3/png/studio/.
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null; linten: () => number[] };
const MAP = "test-results/docs/0.9.3/png/studio";

test.use({ deviceScaleFactor: 2 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
/** De linten van de klepstoppen in 3D (hun lengte in mm). */
const linten = (page: Page) => doek(page).evaluate((h) => (h as Doek).linten());

/** Een bestand van tests/fixtures openen via Openen (zoals een bestand van de gebruiker). */
async function open(page: Page, pad: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: pad.split("/").pop()!, mimeType: "application/json", buffer: readFileSync(pad) });
}

/** KT4, SF4: alles open (Open en dicht › Alles: de kleppen, deurtjes en lades, ook het schuifdeksel) of weer dicht. */
async function open3d(page: Page, stand: "0" | "1") {
  await openDicht(page);
  await page.locator("[data-open-dicht]").getByRole("slider", { name: "Alles", exact: true }).fill(stand);
}

/** Een schermbeeld zonder muis boven een knop (de hover-kleur). */
async function foto(page: Page, naam: string) {
  await page.mouse.move(700, 1300 / 2);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}

/** Een knoop van Opbouw kiezen (de cel; Eigenschappen toont haar groepen). */
async function kies(page: Page, soort: string, pad: string) {
  if (!(await page.locator("[data-opbouw]").count())) await toonVenster(page, "Opbouw");
  await page.locator(`[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`).click();
}

test("KT1: Doos met luikjes → de klep van vak 1 → Klepstop: een lint in 3D → hoek 95° → Ongedaan maken (twee keer)", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await kies(page, "dek", "0.0.0");
  const dek = page.locator('section[data-eg="dek"]');
  const chip = dek.locator('[data-eg-klepstop="klepstop"]');
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  expect(await linten(page)).toEqual([]);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  // KT1: de klep is 75,5 breed (langs het scharnier, ≤ 150): één lint; dicht hangt het in een lus (V316)
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(1);
  // KT4: open spant het lint (de klep draait tot α); dicht zijn de punten dichter bij elkaar
  const dicht = (await linten(page))[0]!;
  await open3d(page, "1");
  await expect.poll(async () => (await linten(page))[0]!).toBeGreaterThan(dicht + 5);
  await foto(page, "klepstop-open");
  await open3d(page, "0");
  // de hoek: berekend 100°; vastzetten op 95
  const hoek = page.locator("#klepstop-hoek-dek");
  await expect(hoek).toHaveValue("100");
  await hoek.fill("95");
  await hoek.blur();
  await expect(hoek).toHaveValue("95");
  // V: 130° ligt buiten 90–120: er verandert niets, de reden staat erbij
  await hoek.fill("130");
  await hoek.blur();
  await expect(dek.locator(".fout")).toContainText("tussen 90° en 120°");
  await foto(page, "klepstop");
  await ongedaan(page).click();
  await expect(page.locator("#klepstop-hoek-dek")).toHaveValue("100");
  await ongedaan(page).click();
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(0);
  await expect(dek.locator('[data-eg-klepstop="klepstop"]')).toHaveAttribute("aria-pressed", "false");
});

// Stap G (V349, O-093-6): de klepstop van het deksel K3 van de basis scharnier heeft een lint in 3D
test("KT1, V349: Naaidoos → Basisdoos › Klepstop: twee linten in 3D (K3 is 250,5 breed) → open spant het lint → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  const basis = page.locator('section[data-eg="basisdoos"]');
  const chip = basis.locator('[data-eg-klepstop="klepstop"]');
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  expect(await linten(page)).toEqual([]);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(2);
  const dicht = (await linten(page))[0]!;
  await open3d(page, "1");
  await expect.poll(async () => (await linten(page))[0]!).toBeGreaterThan(dicht + 5);
  await foto(page, "klepstop-basis-open");
  await open3d(page, "0");
  await ongedaan(page).click();
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(0);
});

test("VL1, VL2: Doos met luikjes → het deurtje → scharnier Onder: een valklep met 2 linten → zonder klepstop → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await kies(page, "deur", "0.2.0");
  const deur = page.locator('section[data-eg="deurtje"]');
  await deur.locator('[data-eg-deur-scharnier="onder"]').click();
  await expect(deur.locator('[data-eg-deur-scharnier="onder"]')).toHaveAttribute("aria-pressed", "true");
  // VL2: standaard een klepstop: 2 linten, α = 90°
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(2);
  await expect(page.locator("#klepstop-hoek-deur")).toHaveValue("90");
  await open3d(page, "1");
  await foto(page, "valklep-open");
  await open3d(page, "0");
  await deur.locator('[data-eg-klepstop="klepstop"]').click();
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(0);
  await ongedaan(page).click();
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(2);
  await ongedaan(page).click();
  await expect(deur.locator('[data-eg-deur-scharnier="links"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => linten(page).then((x) => x.length)).toBe(0);
});

test("SF1: Doos met luikjes → de klep van vak 1 → Schuifdeksel: geleiders in 3D → Ongedaan maken: weer de klep", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await kies(page, "dek", "0.0.0");
  const dek = page.locator('section[data-eg="dek"]');
  await dek.locator('[data-eg-klep="schuif"]').click();
  await expect.poll(() => blok(page, "GE1a")).toBe(true);
  expect(await blok(page, "SH1a")).toBe(true);
  expect(await blok(page, "KL1a")).toBe(false);
  // SF1, V334: de schuifkant is voor (de afgeleide kant rechts is een schot)
  await expect(dek.locator('[data-eg-schuifkant="voor"]')).toHaveAttribute("aria-pressed", "true");
  await open3d(page, "1");
  await foto(page, "schuifdeksel-open");
  await open3d(page, "0");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "KL1a")).toBe(true);
  expect(await blok(page, "GE1a")).toBe(false);
});

test("VZ1: Naaidoos → niveau 1 → Klep (K) → Valse bodem: de plaat in 3D → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await kies(page, "niveau", "0.0.0");
  await gereedschap(page).locator('[data-gereedschap="klep"]').click();
  // VZ1: lager dan het bovenste niveau: Tussenbodem · Valse bodem
  const vals = page.locator('[data-klep="vals"]');
  await expect(vals).toBeVisible();
  await expect(page.locator('[data-klep="vast"]')).toHaveText("Tussenbodem");
  await vals.click();
  await expect.poll(() => blok(page, "VB1a")).toBe(true);
  await expect(vals).toHaveAttribute("aria-pressed", "true");
  // VZ3: de Opbouw noemt de plaat; open en uit elkaar is zij te zien (het deksel open, de bak omhoog)
  await expect(page.locator('[data-opbouw="dek"][data-opbouw-pad="0.0.0"]')).toContainText("Valse bodem");
  await open3d(page, "1");
  await page.locator("[data-uit-elkaar]").fill("1");
  await foto(page, "valse-bodem");
  await page.locator("[data-uit-elkaar]").fill("0");
  await open3d(page, "0");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "VB1a")).toBe(false);
});

test("DH1: een deurtje in vak 2 → In het schot: het schot krijgt een gat → Ongedaan maken: weer de buitenwand", async ({ page }) => {
  test.setTimeout(180_000);
  // tests/fixtures/0.9.3/deurtje-buitenwand.boxbuilder: de Lege basisdoos met 2 vakken (2 : 1), vak 2 dicht, met een
  // deurtje rechts (het voorbeeld van DH1)
  await nieuwOntwerp(page, "modulair", "leeg");
  await open(page, "tests/fixtures/0.9.3/deurtje-buitenwand.boxbuilder");
  await expect.poll(() => blok(page, "SK1")).toBe(true);
  await kies(page, "deur", "0.1.0");
  const deur = page.locator('section[data-eg="deurtje"]');
  await deur.locator('[data-eg-deur-schot="schot"]').click();
  await expect(deur.locator('[data-eg-deur-schot="schot"]')).toHaveAttribute("aria-pressed", "true");
  // DH2, V332: het schot is een plaat met een gat (stroken om de opening)
  await expect.poll(() => blok(page, "SK1")).toBe(false);
  expect(await blok(page, "SK1-g1")).toBe(true);
  await expect(deur.locator('[data-eg-deur-kant="links"]')).toHaveAttribute("aria-pressed", "true");
  await foto(page, "deurtje-schot");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "SK1")).toBe(true);
  await expect(deur.locator('[data-eg-deur-schot="schot"]')).toHaveAttribute("aria-pressed", "false");
});

test("LW1: twee rijen → Basisdoos › Losse wand: Schot 1 → de wand en vier geleiders in 3D → Uit elkaar → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await open(page, "tests/fixtures/0.9.3/twee-rijen.boxbuilder");
  await expect.poll(() => blok(page, "SL1")).toBe(true);
  const basis = page.locator('section[data-eg="basisdoos"]');
  const chip = basis.locator('[data-eg-losse-wand="1"]');
  await expect(chip).toHaveText("Schot 1");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "TW1a")).toBe(true);
  for (const g of ["GW1a", "GW1b", "GW1c", "GW1d"]) expect(await blok(page, g), g).toBe(true);
  expect(await blok(page, "SL1")).toBe(false);
  // O-093-7 (stap G): de losse wand staat in Opbouw
  if (!(await page.locator("[data-opbouw]").count())) await toonVenster(page, "Opbouw");
  await expect(page.locator('[data-opbouw="wand"]')).toHaveText("Losse wand · schot 1");
  await foto(page, "losse-wand");
  // MT54: de wand komt uit de doos (Uit elkaar)
  await expect(page.locator("[data-uit-elkaar]")).toBeEnabled();
  // de halve stand: de wand staat half uit haar sleuven (de hele weg past niet in het beeld)
  await page.locator("[data-uit-elkaar]").fill("0.5");
  await foto(page, "losse-wand-uit-elkaar");
  await page.locator("[data-uit-elkaar]").fill("0");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "SL1")).toBe(true);
  expect(await blok(page, "TW1a")).toBe(false);
});

// Bouwplan 0.9, MT55 (ronde 0.9.2, versie 0.9.3, stap F): de kaart Doos met klepstop, valklep en geheim vak opent met
// de klep met één lint (KT1), de valse bodem VB1 en de valklep met twee linten (VL2); alles open in 3D.
test("MT55: de kaart Doos met klepstop, valklep en geheim vak: drie linten, de valse bodem, de kaart in het menu", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "dekDeurWand");
  await expect.poll(() => blok(page, "VB1a")).toBe(true);
  await expect.poll(() => blok(page, "KL1a")).toBe(true);
  await expect.poll(() => blok(page, "DE1a")).toBe(true);
  await expect.poll(async () => (await linten(page)).length).toBe(3);
  await foto(page, "kaart-dekDeurWand");
  await open3d(page, "1");
  await page.waitForTimeout(800);
  await foto(page, "kaart-dekDeurWand-open");
  await open3d(page, "0");

  // het hoofdmenu: de kaart staat in de groep Modulair, met haar naam
  await page.getByRole("button", { name: "Nieuw" }).first().click();
  const kaart = page.locator('[data-groep="modulair"] button[data-template="modulair"][data-preset="dekDeurWand"]');
  await expect(kaart).toContainText("Doos met klepstop, valklep en geheim vak");
  await kaart.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${MAP}/kaarten-093.png` });
});
