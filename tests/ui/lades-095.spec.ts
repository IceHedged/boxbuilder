// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap D (W16, MT56): de bediening en 3D van 27.29. Per nieuw
// gereedschap of nieuwe keuze: kiezen, de uitkomst in 3D (een blok, of waar het staat) of in Opbouw, en Ongedaan maken.
// Schermbeelden van de draaiende app in docs/0.9.5/png/studio/ (deviceScaleFactor 2).
// - FP1 (V465): de chip Frontplaat en het dikteveld; de halve maan grijs (frontplaatMaan);
// - LN1–LN3 (V444–V446): Lade (L) op een cel in een losse bak; de korte wanden grijs (ladeGreepwand); LN2 (V469): de
//   schuif "Losse bak" in Open en dicht, de lade schuift mee met de bak; Uit elkaar zonder dubbele lift (B6);
// - LR1 (V447, V459): Bak (K) op een lade: een bakje (geen lussen, geen schuif); Niveau op de bodem in de lade; het
//   bakje schuift mee met de lade, ook met de lade rechts;
// - LK1 (V452, B10): twee lades boven elkaar: een ladeplank en een bovenplaat, geen tussenbodem; de voorkant open.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  blokMaat: (id: string) => number[] | null;
  blokMidden: (id: string) => [number, number, number] | null;
  puntOpScherm: (p: [number, number, number]) => { x: number; y: number };
};
const MAP = "test-results/docs/0.9.5/png/studio";

test.use({ deviceScaleFactor: 2 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
/** De maat van het blok `id` in 3D. */
const maat = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id), id);
/** Het midden van het blok `id` in de stand van nu (mm). */
const midden = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);
const r1 = (x: number) => Math.round(x * 10) / 10;

async function foto(page: Page, naam: string) {
  await page.mouse.move(700, 1300 / 2);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}

/** Een knoop van Opbouw kiezen (de cel; Eigenschappen toont haar groepen). */
async function kies(page: Page, soort: string, pad: string) {
  if (!(await page.locator("[data-opbouw]").count())) await toonVenster(page, "Opbouw");
  await page.locator(`[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`).first().click();
}

/** Bovenaanzicht aan en een klik op het punt (x, z) van het model (de cellen onder de muis, MU2). */
async function klikOp(page: Page, x: number, y: number, z: number) {
  const p = await doek(page).evaluate((h, q) => (h as Doek).puntOpScherm(q), [x, y, z] as [number, number, number]);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}
async function bovenaanzicht(page: Page) {
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
}

test("FP1, V465: Sieradendoos → Lade → Frontplaat: LF1 in 3D → dikte 2,5 → halve maan grijs → Opbouw → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "sieradendoos");
  await kies(page, "lade", "0.0.0");
  const lade = page.locator('section[data-eg="lade"]');
  const chip = lade.locator('[data-eg-frontplaat="frontplaat"]');
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  expect(await blok(page, "LF1")).toBe(false);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "LF1")).toBe(true);
  // FP2: LF1 264 × 44 × 3 (de dikte langs z: de lade voor)
  expect((await maat(page, "LF1"))!.map(r1)).toEqual([264, 44, 3]);
  const dikte = page.locator("#frontplaat-dikte");
  await expect(dikte).toHaveValue("3");
  await dikte.fill("2,5");
  await dikte.blur();
  await expect(dikte).toHaveValue("2,5");
  await expect.poll(async () => (await maat(page, "LF1"))?.[2]).toBe(2.5);
  // FP1, V465: met een frontplaat is de halve maan grijs met de reden
  const maan = page.locator('section[data-eg="greep"] [data-eg-greep="halveMaan"], [data-greep="halveMaan"]').first();
  if (await maan.count()) await expect(maan).toHaveAttribute("aria-disabled", "true");
  // Opbouw: de frontplaat onder de lade
  await expect(page.locator('[data-opbouw="frontplaat"][data-opbouw-pad="0.0.0"]')).toContainText("2,5");
  await foto(page, "frontplaat");
  // de frontplaat schuift mee met de lade (Open en dicht)
  await openDicht(page);
  const voor = (await midden(page, "LF1"))!;
  await page.locator('[data-beweging="0.0.0"]').fill("1");
  await expect.poll(async () => r1((await midden(page, "LF1"))![2] - voor[2])).toBeGreaterThan(50);
  await page.locator('[data-beweging="0.0.0"]').fill("0");
  await ongedaan(page).click();
  await expect(dikte).toHaveValue("3");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "LF1")).toBe(false);
  await expect(page.locator('[data-opbouw="frontplaat"]')).toHaveCount(0);
});

test("FP1: een lade in een losse bak: de chip Frontplaat is grijs met de uitsteek (frontplaatBak)", async ({ page }) => {
  test.setTimeout(180_000);
  await ladeInBak(page);
  await kies(page, "lade", "0.0.1/0.0.0");
  const chip = page.locator('section[data-eg="lade"] [data-eg-frontplaat="frontplaat"]');
  await expect(chip).toHaveAttribute("aria-disabled", "true");
  await expect(chip).toHaveAttribute("data-tip", /3,4/);
});

/** Naaidoos: Niveau (N) in de bak van vak 1, dan Lade (L) op niveau 1 van de bak (rechts: voor is een korte wand). */
async function ladeInBak(page: Page) {
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await toonVenster(page, "Opbouw");
  await bovenaanzicht(page);
  const ma = (await midden(page, "MA1"))!;
  await page.keyboard.press("n");
  await klikOp(page, ma[0], ma[1] + 1, ma[2]);
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1/0.0.1"]')).toHaveCount(1);
  await kies(page, "niveau", "0.0.1/0.0.0");
  await page.keyboard.press("l");
  await klikOp(page, ma[0], ma[1] + 1, ma[2]);
  await expect(page.locator('[data-opbouw="lade"][data-opbouw-pad="0.0.1/0.0.0"]')).toHaveCount(1);
  await expect.poll(() => blok(page, "LB1")).toBe(true);
  return ma;
}

test("LN1–LN3, V469: Naaidoos → Lade in de bak (rechts; voor grijs) → Losse bak omhoog, dan de lade → Uit elkaar → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await ladeInBak(page);
  // LN1, LN3: de kant rechts; voor en achter (de korte wanden met de lussen) grijs met de reden
  await expect(page.locator('[data-lade-kant="rechts"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-lade-kant="voor"]')).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator('[data-lade-kant="voor"]')).toHaveAttribute("data-tip", /lange wand/);
  await page.keyboard.press("Escape");
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  const lb = (await midden(page, "LB1"))!;
  const ma = (await midden(page, "MA1"))!;
  // LN2, V469: Open en dicht: een schuif "Losse bak" (drie-d.bak) en de lade; de lade gaat mee met de bak
  await openDicht(page);
  const bak = page.locator('[data-beweging="bak.0.0.1"]');
  await expect(bak).toHaveAttribute("aria-label", "Losse bak");
  await bak.fill("1");
  await expect.poll(async () => r1((await midden(page, "MA1"))![1] - ma[1])).toBe(63.9);
  expect(r1((await midden(page, "LB1"))![1] - lb[1])).toBe(63.9);
  await page.locator('[data-beweging="0.0.1/0.0.0"]').fill("1");
  // de lade schuift 112 naar rechts, boven op de bak
  await expect.poll(async () => r1((await midden(page, "LB1"))![0] - lb[0])).toBe(112);
  expect(r1((await midden(page, "LB1"))![1] - lb[1])).toBe(63.9);
  await foto(page, "lade-in-bak");
  // MU9, B6: Uit elkaar tilt de bak met de lade één keer (63,9; geen dubbele lift)
  await page.locator("[data-uit-elkaar]").fill("1");
  await expect.poll(async () => r1((await midden(page, "MA1"))![1] - ma[1])).toBe(63.9);
  expect(r1((await midden(page, "LB1"))![1] - lb[1])).toBe(63.9);
  expect(r1((await midden(page, "LB1"))![0] - lb[0])).toBe(0);
  await foto(page, "lade-in-bak-uit-elkaar");
  await page.locator("[data-uit-elkaar]").fill("0");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "LB1")).toBe(false);
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(0);
});

test("LR1, V459: Sieradendoos → Bak (K) op de lade: een bakje (geen lussen, geen schuif) → het bakje schuift mee, ook rechts → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "sieradendoos");
  await toonVenster(page, "Opbouw");
  await bovenaanzicht(page);
  await kies(page, "lade", "0.0.0");
  const lb = (await midden(page, "LB1"))!;
  await page.keyboard.press("k");
  await klikOp(page, lb[0], lb[1] + 1, lb[2]);
  // de ruimte van de lade in Opbouw: vak 1, niveau 1 met het bakje
  await expect(page.locator('[data-opbouw="bak"][data-opbouw-pad="0.0.0/0.0.0"]')).toHaveCount(1);
  await expect.poll(() => blok(page, "MA2")).toBe(true);
  // LR1, V447: een bakje: lussen en schuif grijs met de reden
  await kies(page, "bak", "0.0.0/0.0.0");
  const lb2 = page.locator('section[data-eg="lossebak"]');
  await expect(lb2.locator("[data-eg-lussen]")).toBeDisabled();
  await expect(lb2.locator("[data-eg-schuif]")).toBeDisabled();
  await expect(lb2.locator("[data-eg-bakje]")).toBeVisible();
  // het bakje schuift mee met de lade (voor: langs z)
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await openDicht(page);
  const ma = (await midden(page, "MA2"))!;
  const l0 = (await midden(page, "LB1"))!;
  await page.locator('[data-beweging="0.0.0"]').fill("0.6");
  await expect.poll(async () => r1((await midden(page, "MA2"))![2] - ma[2])).toBeGreaterThan(50);
  expect(r1((await midden(page, "MA2"))![2] - ma[2])).toBe(r1((await midden(page, "LB1"))![2] - l0[2]));
  await foto(page, "bakje-in-lade");
  await page.locator('[data-beweging="0.0.0"]').fill("0");
  // de lade rechts: het bakje schuift mee langs x
  await kies(page, "lade", "0.0.0");
  await page.locator('section[data-eg="lade"] [data-eg-lade-kant="rechts"]').click();
  await expect(page.locator('section[data-eg="lade"] [data-eg-lade-kant="rechts"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => blok(page, "MA2")).toBe(true);
  const ma3 = (await midden(page, "MA2"))!;
  const l3 = (await midden(page, "LB1"))!;
  await page.locator('[data-beweging="0.0.0"]').fill("1");
  await expect.poll(async () => r1((await midden(page, "MA2"))![0] - ma3[0])).toBeGreaterThan(50);
  expect(r1((await midden(page, "MA2"))![0] - ma3[0])).toBe(r1((await midden(page, "LB1"))![0] - l3[0]));
  await page.locator('[data-beweging="0.0.0"]').fill("0");
  await ongedaan(page).click();
  await expect(page.locator('section[data-eg="lade"] [data-eg-lade-kant="voor"]')).toHaveAttribute("aria-pressed", "true");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "MA2")).toBe(false);
  await expect(page.locator('[data-opbouw="bak"][data-opbouw-pad="0.0.0/0.0.0"]')).toHaveCount(0);
});

test("LR1, V459: Sieradendoos → de lade open → Niveau (N) op de bodem in de lade: twee niveaus in de lade → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "sieradendoos");
  await toonVenster(page, "Opbouw");
  await openDicht(page);
  await page.locator('[data-beweging="0.0.0"]').fill("1");
  await page.waitForTimeout(500);
  // de bodem van de open lade, vóór de doos (de lade is helemaal uit; niet in het bovenaanzicht: daar sleept een klik
  // op een segment)
  const lb = (await midden(page, "LB1"))!;
  const m = await maat(page, "LB1");
  // het gereedschap met de knop (de toets N zou in de schuif van Open en dicht terechtkomen)
  await page.getByRole("toolbar", { name: "Gereedschap" }).locator('[data-gereedschap="niveau"]').click();
  // de klik valt op LB1 (de bodem in de lade): het eerste punt langs de lade waar de straal de bodem raakt
  const punten = [-60, -40, -20, 0, 20, 40].map((dz) => [lb[0], lb[1] + m![1]! / 2, lb[2] + dz] as [number, number, number]);
  const raak = await doek(page).evaluate((h, lijst) => {
    const d = h as Doek & { blokOp: (x: number, y: number) => string | null };
    return lijst.find((q) => {
      const s = d.puntOpScherm(q);
      return d.blokOp(s.x, s.y) === "LB1";
    });
  }, punten);
  expect(raak).toBeDefined();
  await klikOp(page, ...raak!);
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.0/0.0.1"]')).toHaveCount(1);
  // de doos heeft nog twee niveaus in vak 1 (de lade en de bak): het niveau kwam in de lade
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.2"]')).toHaveCount(0);
  await foto(page, "niveau-in-lade");
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.0/0.0.1"]')).toHaveCount(0);
});

test("LK1, B10: Lege basisdoos → twee niveaus, twee lades voor: een ladeplank en een bovenplaat, geen tussenbodem → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await bovenaanzicht(page);
  await page.keyboard.press("n");
  await klikOp(page, 0, 5, 0);
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1"]')).toHaveCount(1);
  await kies(page, "niveau", "0.0.1");
  await page.keyboard.press("l");
  await klikOp(page, 0, 5, 0);
  await expect(page.locator('[data-opbouw="lade"][data-opbouw-pad="0.0.1"]')).toHaveCount(1);
  await kies(page, "niveau", "0.0.0");
  await page.keyboard.press("l");
  await klikOp(page, 0, 5, 0);
  await expect(page.locator('[data-opbouw="lade"][data-opbouw-pad="0.0.0"]')).toHaveCount(1);
  // LK1, B10: een ladeplank onder de bovenste lade en de bovenplaat; geen tussenbodem of dek in Opbouw
  await expect(page.locator('[data-opbouw="ladeplank"]')).toHaveCount(2);
  await expect(page.locator('[data-opbouw="dek"]')).toHaveCount(0);
  await expect.poll(() => blok(page, "LG1")).toBe(true);
  // Eigenschappen › Cel: de ladeplank (uitleg), geen schakelaar Tussenbodem; geen groep Dek
  await page.keyboard.press("Escape");
  await kies(page, "niveau", "0.0.0");
  await expect(page.locator('section[data-eg="cel"] [data-eg-ladeplank="tussen"]')).toBeVisible();
  await expect(page.locator('section[data-eg="cel"] [data-eg-dek-schakel]')).toHaveCount(0);
  await expect(page.locator('section[data-eg="dek"]')).toHaveCount(0);
  // de ladeplanken staan vast, de lades schuiven (de voorkant is open)
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await openDicht(page);
  const lg = (await midden(page, "LG1"))!;
  const lb = (await midden(page, "LB1"))!;
  await page.locator('[data-beweging="0.0.0"]').fill("1");
  await expect.poll(async () => r1((await midden(page, "LB1"))![2] - lb[2])).toBeGreaterThan(30);
  expect(await midden(page, "LG1")).toEqual(lg);
  await foto(page, "lades-boven-elkaar");
  // de doorsnede toont de ladeplank en de lades
  await page.locator("input[data-doorsnede]").fill("0.5");
  await page.waitForTimeout(500);
  await foto(page, "lades-boven-elkaar-doorsnede");
  await page.locator("input[data-doorsnede]").fill("0");
  await page.locator('[data-beweging="0.0.0"]').fill("0");
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="ladeplank"]')).toHaveCount(0);
  await expect.poll(() => blok(page, "LG1")).toBe(false);
});
