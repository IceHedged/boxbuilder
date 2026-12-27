// H27, 27.34 (versie 0.9.7, stap D; V833 … V843): de open punten in de bediening en 3D, nagespeeld in de draaiende
// app (1280 × 800). De ontwerpen staan in tests/helpers/ontwerpen-097-3d.ts; de regels zelf toetst
// tests/h27-097-bediening-3d.test.ts. Geen schermbeelden in docs/.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openDicht, toonVenster } from "./helpers/box";

type V3 = [number, number, number];
type Doek = HTMLElement & {
  blokMidden: (id: string) => V3 | null;
  blokMaat: (id: string) => number[] | null;
  blokIds: () => string[];
  lussenPlat: () => string[];
  puntOpScherm: (p: V3) => { x: number; y: number };
};
const doek = (page: Page) => page.getByTestId("weergave3d");
const midden = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);
const ids = (page: Page, patroon: RegExp) => doek(page).evaluate((h, p) => (h as Doek).blokIds().filter((x) => new RegExp(p).test(x)), patroon.source);
const scherm = (page: Page, p: V3) => doek(page).evaluate((h, p) => (h as Doek).puntOpScherm(p), p);
const celpad = (page: Page) => page.locator("[data-celpad]");
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

async function open(page: Page, naam: string) {
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: `${naam}.boxbuilder`, mimeType: "application/json", buffer: readFileSync(`tests/fixtures/0.9.7/${naam}.boxbuilder`) });
  await expect.poll(async () => (await ids(page, /./)).length).toBeGreaterThan(0);
  await page.mouse.move(640, 792);
  await page.waitForTimeout(300);
}
async function schuif(page: Page, kiezer: string, v: number) {
  await page.locator(kiezer).evaluate((el, v) => {
    (el as HTMLInputElement).value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
}

test("V836, V841 (O-096-20, O-096-30): het etiketvak slepen met Kiezen; een klik erop kiest zijn cel; dubbelklik zet de berekende plaats; één stap Ongedaan maken", async ({ page }) => {
  await open(page, "etiket");
  const id = (await ids(page, /^EV/))[0]!;
  const begin = (await midden(page, id))!;
  // naast het venster van het bord
  const op = async (dx: number, dy: number) => scherm(page, [begin[0] - 30 + dx, begin[1] + dy, begin[2]]);
  const a = await op(0, 0);
  // een klik zonder slepen: de cel, geen nieuwe plaats
  await page.mouse.click(a.x, a.y);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "0.0.0");
  expect(await midden(page, id)).toEqual(begin);
  // SG6: twee keer neer binnen 400 ms is een dubbelklik; het beeld staat na de keuze stil
  await page.waitForTimeout(700);
  const [a2, b] = [await op(0, 0), await op(20, 5)];
  await page.mouse.move(a2.x, a2.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
  const na = (await midden(page, id))!;
  expect(na[0] - begin[0]).toBeGreaterThan(15);
  expect(na[1] - begin[1]).toBeGreaterThan(2);
  expect(na[2]).toBeCloseTo(begin[2], 6);
  await page.waitForTimeout(500);
  const c = await scherm(page, [na[0] - 30, na[1], na[2]]);
  await page.mouse.dblclick(c.x, c.y);
  await expect.poll(() => midden(page, id)).toEqual(begin);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ }).click();
  await expect.poll(() => midden(page, id)).toEqual(na);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ }).click();
  await expect.poll(() => midden(page, id)).toEqual(begin);
});

test("V841 (O-096-30): met Kiezen kiest een klik precies op een lusje de cel", async ({ page }) => {
  await open(page, "bakken-op-elkaar");
  const plat = await doek(page).evaluate((h) => (h as Doek).lussenPlat());
  const lus = (await ids(page, /^lus\./)).find((x) => !plat.includes(x) && !x.includes("vast"))!;
  const m = (await midden(page, lus))!;
  const p = await scherm(page, [m[0], m[1] + 4, m[2]]);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "");
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
  await expect(celpad(page)).not.toHaveAttribute("data-celpad", "");
});

test("V839 (O-097-9 b): de lussen liggen plat onder de bak erboven en staan op onder Uit elkaar", async ({ page }) => {
  await open(page, "bakken-op-elkaar");
  const plat = () => doek(page).evaluate((h) => (h as Doek).lussenPlat());
  expect((await plat()).length).toBe(2);
  await schuif(page, "[data-uit-elkaar]", 1);
  await expect.poll(plat).toEqual([]);
  await schuif(page, "[data-uit-elkaar]", 0);
  await expect.poll(async () => (await plat()).length).toBe(2);
});

test("V840 (O-096-13, O-096-30): het losse deksel van de toren blijft in beeld als het omhoog gaat", async ({ page }) => {
  await open(page, "toren-los-deksel");
  // V846: een klik met Kiezen (een cel) is geen beweging van de camera: zij blijft het model volgen
  const wand = await scherm(page, (await midden(page, "L1A"))!);
  await page.mouse.click(wand.x, wand.y);
  await openDicht(page);
  await schuif(page, '[data-open-dicht] input[data-beweging="deksel"]', 1);
  await page.waitForTimeout(500);
  const vak = (await doek(page).boundingBox())!;
  const deksel = await ids(page, /^K[ABC]\d?$/);
  expect(deksel.length).toBeGreaterThan(0);
  for (const id of deksel) {
    const m = (await midden(page, id))!;
    const p = await scherm(page, m);
    expect(p.y, id).toBeGreaterThan(vak.y);
    expect(p.y, id).toBeLessThan(vak.y + vak.height);
  }
});

test("V834 (O-096-20): het veld Straal volgt Greep van; V843 (O-096-18): op 1280 breed heeft de optiezone van Klep pijlen", async ({ page }) => {
  await open(page, "twee-duimen");
  await toonVenster(page, "Opbouw");
  await page.locator('[data-opbouw-venster] [data-opbouw="bak"]').first().click();
  const doel = (d: string) => page.locator(`[data-eg-greep-doel="${d}"]`);
  const veld = page.locator("#greep-straal");
  await doel("dek").click();
  await veld.fill("8");
  await veld.press("Enter");
  await doel("bak").click();
  await veld.fill("6");
  await veld.press("Enter");
  await doel("dek").click();
  await expect(veld).toHaveValue("8");
  await doel("bak").click();
  await expect(veld).toHaveValue("6");
  await gereedschap(page, "klep").click();
  await expect(page.locator("[data-optiezone-pijl]").first()).toBeVisible();
});

test("V835 (O-096-21): een cel die een module weigert, is rood vóór de klik; het venster Eigen modules ligt niet over de doos", async ({ page }) => {
  await open(page, "bak-klep");
  await toonVenster(page, "Eigen modules");
  const kiezer = page.waitForEvent("filechooser");
  await page.locator("[data-modules-import]").click();
  await (await kiezer).setFiles("tests/fixtures/0.9.6/modules-export.json");
  await page.locator("[data-module-kies]").first().click();
  const vak = (await page.locator("[data-modules]").boundingBox())!;
  // de hoogste rand van de doos in beeld ligt onder het venster
  const top = await scherm(page, [-102, 72, -67]);
  expect(vak.y + vak.height).toBeLessThan(top.y);
  const p = await scherm(page, [0, 70, 0]);
  await page.mouse.move(p.x - 3, p.y);
  await page.mouse.move(p.x, p.y);
  await expect(page.locator("[data-modules-zweef]")).toBeVisible();
  await expect.poll(() => doek(page).evaluate((h) => h.dataset.geestRood ?? "")).toMatch(/^cel:/);
  await page.keyboard.press("Escape");
  await expect.poll(() => doek(page).evaluate((h) => h.dataset.geestRood ?? "")).toBe("");
});

test("V833 (O-096-13): het venster in de klep van een zwenkbak is met het gereedschap Klep te slepen", async ({ page }) => {
  await open(page, "venster-links");
  await gereedschap(page, "klep").click();
  const stukken = () => doek(page).evaluate((h) => { const d = h as Doek; return Object.fromEntries(d.blokIds().filter((x) => /^zwenkLinks~KL1a/.test(x)).map((x) => [x, d.blokMaat(x)])); });
  const voor = await stukken();
  // een sleepbaar stuk is een hoek van het venster; zoek er een op het scherm
  let gelukt = false;
  for (const id of Object.keys(voor)) {
    const m = (await midden(page, id))!;
    const [a, b] = [await scherm(page, m), await scherm(page, [m[0] + 5, m[1], m[2]])];
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 5 });
    await page.mouse.up();
    if (JSON.stringify(await stukken()) !== JSON.stringify(voor)) { gelukt = true; break; }
  }
  expect(gelukt).toBe(true);
});

test("O-097-44 (0.9.7, stap E): de vensters Eigen modules en Open en dicht liggen bij het openen naast elkaar", async ({ page }) => {
  await open(page, "bak-klep");
  await toonVenster(page, "Eigen modules");
  await openDicht(page);
  const vak = async (naam: string) => (await page.getByRole("dialog", { name: naam, exact: true }).boundingBox())!;
  const [modules, dicht, eigenschappen] = [await vak("Eigen modules"), await vak("Open en dicht"), await vak("Eigenschappen")];
  expect(modules.x).toBeGreaterThanOrEqual(dicht.x + dicht.width);
  expect(modules.x + modules.width).toBeLessThanOrEqual(eigenschappen.x);
});
