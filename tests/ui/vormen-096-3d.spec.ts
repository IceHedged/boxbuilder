// 27.31 RP3, RP4, TO2, LO2, ZN2–ZN4, SI1–SI3, MU9 (V518, V557, V565, V577; ronde 0.9.5 "nieuwe vormen", versie 0.9.6,
// stap D): de 3D-weergave en de beweging van de nieuwe basissen in de echte app. Per ontwerp: dicht, halverwege, open,
// uit elkaar en de doorsnede, met in elke stand de plaats van een paar delen in 3D tegen de plaats die de kern geeft
// (tests/fixtures/0.9.6/3d-plaatsen.json, door de kern geschreven en door tests/h27-096-drie-d.test.ts bewaakt:
// Playwright kan de kern zelf niet laden), en een schermbeeld in docs/0.9.6/scherm/ (bekeken naast docs/0.9.6/schets/png en de foto van de ladetoren).
// De ontwerpen zijn de bestanden van tests/fixtures/0.9.6 (tests/h27-096-drie-d.test.ts bewaakt dat zij gelijk zijn aan
// wat de gereedschappen bouwen).
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { Geval3D, Plaatsen3D, Stand3D } from "../helpers/ontwerpen-096-3d";
import { openDicht, zorgVoorVenster } from "./helpers/box";

type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null; blokMidden: (id: string) => [number, number, number] | null };

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
const MAP = "test-results/docs/0.9.6/scherm";
const PLAATSEN = JSON.parse(readFileSync("tests/fixtures/0.9.6/3d-plaatsen.json", "utf8")) as Plaatsen3D;

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });
test.beforeAll(() => mkdirSync(MAP, { recursive: true }));
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

const eerste = (naam: string) => PLAATSEN.gevallen.find((g) => g.naam === naam)!.eerste;
const heeft = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);

async function open(page: Page, naam: string, eerste: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: `${naam}.boxbuilder`, mimeType: "application/json", buffer: readFileSync(`tests/fixtures/0.9.6/${naam}.boxbuilder`) });
  await expect.poll(() => heeft(page, eerste)).toBe(true);
}

/** Een schuif zetten zoals de gebruiker (alleen een schuif die aan staat). */
async function schuif(page: Page, kiezer: string, v: number) {
  const s = page.locator(kiezer);
  await expect(s).toBeEnabled();
  await s.evaluate((el, v) => {
    const i = el as HTMLInputElement;
    i.value = String(v);
    i.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
}
const ALLES = '[data-open-dicht] input[aria-label="Alles"]';
const sluitOpenDicht = (page: Page) => page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
async function alles(page: Page, v: number) {
  await openDicht(page);
  await schuif(page, ALLES, v);
  await sluitOpenDicht(page);
}

async function foto(page: Page, naam: string) {
  await page.mouse.move(640, 792);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}

const ladesInBeeld = async (page: Page) => ((await doek(page).getAttribute("data-lades")) ?? "").split(" ").filter((x) => x && !x.endsWith(":0")).sort().join(" ");

/** De weergave staat in deze stand: de lades, wat af is, en elk deel waar de kern het zet (op 0,05 mm). */
async function inStand(page: Page, s: Stand3D, wat: string, opties: { open?: boolean } = {}) {
  await expect.poll(() => ladesInBeeld(page), { message: `${wat}: lades` }).toBe(s.lades);
  await expect(doek(page), `${wat}: af`).toHaveAttribute("data-af", s.af);
  if (opties.open !== false) await expect(doek(page), `${wat}: open`).toHaveAttribute("data-open", String(s.open));
  for (const [id, want] of Object.entries(s.plaats)) {
    // wat af is, staat niet in beeld: daar valt niets te meten
    await expect
      .poll(async () => {
        const p = await doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);
        return p ? Math.max(...p.map((x, i) => Math.abs(x - want[i]!))) : 999;
      }, { message: `${wat}: ${id}` })
      .toBeLessThan(0.05);
  }
}

for (const g of PLAATSEN.gevallen as Geval3D[]) {
  test(`${g.naam}: dicht, halverwege, open, uit elkaar en de doorsnede; 3D zet de delen waar de kern ze zet`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, g.naam, g.eerste);
    // dicht
    await expect(doek(page)).toHaveAttribute("data-rood", "");
    await inStand(page, g.standen.dicht, "dicht");
    await foto(page, `3d-${g.naam}-1-dicht`);
    // halverwege en open: de schuif Alles speelt de fasen na elkaar (RP3); TO2 (a): het deksel van de toren is af zodra
    // een latere fase begint
    await alles(page, g.half);
    await inStand(page, g.standen.half, "halverwege");
    await expect(doek(page)).toHaveAttribute("data-rood", "");
    await foto(page, `3d-${g.naam}-2-half`);
    await alles(page, 1);
    await inStand(page, g.standen.open, "open");
    await expect(doek(page)).toHaveAttribute("data-rood", "");
    await foto(page, `3d-${g.naam}-3-open`);
    await alles(page, 0);
    await inStand(page, g.standen.dicht, "weer dicht");
    // uit elkaar: de schuif staat aan; eerst de hele beweging, dan (MU9) de losse bakken omhoog
    await schuif(page, "[data-uit-elkaar]", 1);
    await inStand(page, g.standen.uit, "uit elkaar");
    await foto(page, `3d-${g.naam}-4-uit-elkaar`);
    await schuif(page, "[data-uit-elkaar]", 0);
    await inStand(page, g.standen.dicht, "na uit elkaar");
    // de doorsnede (dicht): het snijvlak halverwege
    await schuif(page, "input[data-doorsnede]", 0.5);
    await expect(doek(page)).toHaveAttribute("data-doorsnede", "0.5");
    await foto(page, `3d-${g.naam}-5-doorsnede`);
  });
}

test("LO2, RP3, V577: een lade uittrekken zet eerst de rompen open; de rompen dichtdoen schuift eerst de lades in", async ({ page }) => {
  await open(page, "ladetoren", eerste("ladetoren"));
  await openDicht(page);
  // de schuif van één lade (dicht): de rompen gaan 90° open, alleen die lade komt uit
  await schuif(page, '[data-open-dicht] input[data-beweging="0.0.2"]', 0.6);
  expect(PLAATSEN.lade.uit.lades).toBe("0.0.2:0.6");
  expect(PLAATSEN.lade.uit.open).toBe(1);
  await inStand(page, PLAATSEN.lade.uit, "één lade uit");
  await expect(page.locator("[data-open-dicht-schuif]")).toHaveValue("1");
  await sluitOpenDicht(page);
  await foto(page, "3d-ladetoren-6-een-lade");
  // de schuif Open – dicht naar de helft: de lade schuift in, de rompen staan halfopen
  await openDicht(page);
  await schuif(page, "[data-open-dicht-schuif]", 0.5);
  expect(PLAATSEN.lade.half.lades).toBe("");
  await inStand(page, PLAATSEN.lade.half, "rompen halfopen");
  await expect(page.locator('[data-open-dicht] input[data-beweging="0.0.2"]')).toHaveValue("0");
});

test("TO2 (a), V565, V577: het deksel gaat eerst omhoog en is af (uit beeld) zodra helft B draait; terug op de toren sluit alles", async ({ page }) => {
  await open(page, "toren-deksel", eerste("toren-deksel"));
  await openDicht(page);
  // de schuif van de lade (fase 3): het deksel af, helft B open, dan de lade
  await schuif(page, '[data-open-dicht] input[data-beweging="0.0.0"]', 0.6);
  expect(PLAATSEN.deksel.lade.af).toBe("deksel");
  expect(PLAATSEN.deksel.lade.lades).toBe("0.0.0:0.6 deksel:1");
  await inStand(page, PLAATSEN.deksel.lade, "lade uit");
  // het deksel terug op de toren (de schuif Deksel): alles van een latere fase sluit, het deksel is weer in beeld
  await schuif(page, '[data-open-dicht] input[data-beweging="deksel"]', 0.5);
  expect(PLAATSEN.deksel.terug.af).toBe("");
  expect(PLAATSEN.deksel.terug.lades).toBe("deksel:0.5");
  await inStand(page, PLAATSEN.deksel.terug, "deksel half");
  await sluitOpenDicht(page);
  await foto(page, "3d-toren-deksel-6-deksel-omhoog");
});

test("RP4, KB5, V577: de delen van een botsing uit KB5 zijn rood, met de reden en de remedie voor de gebruiker", async ({ page }) => {
  await open(page, "zwenk-valklep-knop", "A");
  // KB5 loopt in de werker; daarna zijn beide delen van elk paar rood (in elke stand)
  await expect.poll(async () => ((await doek(page).getAttribute("data-rood")) ?? "").split(" ").filter(Boolean).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  const rood = ((await doek(page).getAttribute("data-rood")) ?? "").split(" ");
  expect(rood).toContain("zwenkLinks~A");
  for (const id of rood) expect(await heeft(page, id), id).toBe(true);
  await alles(page, 0.5);
  expect(((await doek(page).getAttribute("data-rood")) ?? "").split(" ")).toEqual(rood);
  await foto(page, "3d-zwenk-botsing-rood");
  // de rode delen zijn precies de delen die het venster Meldingen noemt, met de reden en de remedie (grens 7)
  await zorgVoorVenster(page, "Meldingen");
  const regels = page.locator("[data-meldingen] [data-botsing]");
  await expect(regels.first()).toContainText(/botsen als de doos opengaat .* Verplaats of verwijder een van de twee/);
  const genoemd = await regels.evaluateAll((els) => els.flatMap((e) => [e.getAttribute("data-botsing-a")!, e.getAttribute("data-botsing-b")!]));
  expect([...new Set(genoemd)].sort()).toEqual([...rood].sort());
});

test("MG22, MU41: de magneten van de ladevangers staan in de gedraaide rompen in hun plaat, dicht en open", async ({ page }) => {
  await open(page, "ladetoren-vangers", eerste("ladetoren-vangers"));
  const ids = Object.keys(PLAATSEN.vangers.dicht.plaats);
  expect(ids).toHaveLength(8);
  // de magneten zijn verstopt (MG5a): alleen met "Scharnieren tonen" in beeld
  expect(await heeft(page, ids[0]!)).toBe(false);
  await page.getByRole("button", { name: "Scharnieren tonen (S)" }).click();
  for (const id of ids) expect(await heeft(page, id), id).toBe(true);
  await inStand(page, PLAATSEN.vangers.dicht, "dicht");
  await alles(page, 1);
  await inStand(page, PLAATSEN.vangers.open, "open");
  await foto(page, "3d-ladetoren-vangers-6-magneten");
});

test("ZN3, V557, V577: op elk draaipunt van een arm staat een messing kop van een splitpen, dicht en open", async ({ page }) => {
  await open(page, "zwenk", eerste("zwenk"));
  // de echte vorm van een arm (85,5 × 15 × 2, schuin) bewaakt tests/h27-096-drie-d.test.ts (eigenDoos); hier: de koppen
  // van de splitpennen staan op de draaipunten en gaan met de armen en de bakken mee, en het beeld (3d-zwenk-*.png)
  const ids = Object.keys(PLAATSEN.splitpennen.dicht.plaats);
  expect(ids).toHaveLength(16);
  for (const id of ids) expect(await heeft(page, id), id).toBe(true);
  await inStand(page, PLAATSEN.splitpennen.dicht, "dicht");
  await alles(page, 1);
  await inStand(page, PLAATSEN.splitpennen.open, "open");
});

// Eén test per doos: elk beeld van de draaiende doos kost zonder grafische kaart (de CI-runner) enkele seconden.
for (const [naam, ids] of Object.entries(PLAATSEN.sier)) {
  test(`SI1–SI3: de vulling, de voetjes en het etiketvak staan in 3D (${naam})`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, naam, ids[0]!);
    expect(ids.length, naam).toBeGreaterThanOrEqual(6);
    for (const id of ids) expect(await heeft(page, id), id).toBe(true);
    // van lager bekeken, zodat de voetjes onder de doos te zien zijn
    const vak = (await doek(page).boundingBox())!;
    await page.mouse.move(vak.x + vak.width / 2, vak.y + vak.height / 2);
    await page.mouse.down();
    await page.mouse.move(vak.x + vak.width / 2, vak.y + vak.height / 2 - 170, { steps: 4 });
    await page.mouse.up();
    await foto(page, `3d-${naam}-6-voetjes`);
  });
}
