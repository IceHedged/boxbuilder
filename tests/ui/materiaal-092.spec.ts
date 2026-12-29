// Bouwplan 0.9, ronde 0.9.1 "materiaal" (versie 0.9.2), stap D (MT56): de bediening van DI5, LP1 en TG2. Elk nieuw
// gereedschap en elke nieuwe keuze: kiezen, de uitkomst (in 3D, in de indeling of in de stuklijst) en Ongedaan maken.
// Schermbeelden van de draaiende app in docs/0.9.2/png/studio/.
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number }; blokOp: (x: number, y: number) => string | null; blokMaat: (id: string) => number[] | null };
const MAP = "test-results/docs/0.9.2/png/studio";

test.use({ deviceScaleFactor: 2 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Het eerste punt van de lijst waar het blok `id` zichtbaar is. */
async function zichtbaarPunt(page: Page, id: string, punten: [number, number, number][]) {
  const p = await doek(page).evaluate(
    (h, { id, punten }) => {
      const d = h as Doek;
      return punten.map((q) => d.puntOpScherm(q)).find((s) => d.blokOp(s.x, s.y) === id) ?? null;
    },
    { id, punten },
  );
  expect(p, `${id} is nergens zichtbaar`).not.toBeNull();
  return p!;
}

/** De maat van een blok in 3D (x, y, z). */
const maat = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id), id);

/** Een bestand van tests/fixtures openen via Openen (zoals een bestand van de gebruiker). */
async function open(page: Page, pad: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: pad.split("/").pop()!, mimeType: "application/json", buffer: readFileSync(pad) });
}

test("DI5: Doos met luikjes → Dikte (A) → klik op de klep → 1,5: de klep is 1,5 dik in 3D → Zoals het ontwerp → 2 → Ongedaan maken", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await page.locator("body").click({ position: { x: 2, y: 300 } });
  await page.keyboard.press("a");
  await expect(gereedschap(page).locator('[data-gereedschap="dikte"]')).toHaveAttribute("aria-pressed", "true");

  // de klep (KL1a, bovenkant op 71,1), dikte 2 (t)
  const opKlep: [number, number, number][] = [];
  for (let x = -110; x <= -50; x += 10) for (const z of [0, 20, -20, 35]) opKlep.push([x, 71.1, z]);
  const k = await zichtbaarPunt(page, "KL1a", opKlep);
  expect((await maat(page, "KL1a"))?.[1]).toBe(2);
  await page.mouse.move(k.x, k.y);
  await page.mouse.click(k.x, k.y);
  await expect(page.locator("[data-dikte-doel]")).toHaveAttribute("data-dikte-doel", "dek");
  const veld = page.locator("#dikte-waarde");
  await expect(veld).toHaveValue("2");
  await expect(page.locator("[data-dikte-ontwerp]")).toBeDisabled();

  // 1,5: de klep wordt dunner in 3D (DI1, KP3); één stap Ongedaan maken
  await veld.fill("1,5");
  await veld.blur();
  await expect.poll(async () => (await maat(page, "KL1a"))?.[1]).toBe(1.5);
  await expect(page.locator("[data-dikte-ontwerp]")).toBeEnabled();
  await page.screenshot({ path: `${MAP}/dikte-klep.png` });

  // V301: 4,5 kan niet (1 tot en met 4); er verandert niets
  await veld.fill("4,5");
  await veld.blur();
  await expect.poll(async () => (await maat(page, "KL1a"))?.[1]).toBe(1.5);

  // Zoals het ontwerp: het veld is weg, de klep weer 2
  await page.locator("[data-dikte-ontwerp]").click();
  await expect.poll(async () => (await maat(page, "KL1a"))?.[1]).toBe(2);
  // Ongedaan maken: weer 1,5; nog eens: 2
  await ongedaan(page).click();
  await expect.poll(async () => (await maat(page, "KL1a"))?.[1]).toBe(1.5);
  await ongedaan(page).click();
  await expect.poll(async () => (await maat(page, "KL1a"))?.[1]).toBe(2);
});

test("DI5: een deel zonder eigen dikte (de bodem) geeft een weigering met reden en remedie", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await gereedschap(page).locator('[data-gereedschap="dikte"]').click();
  // een punt op de bodem van de open doos (een deel van de doos zelf, geen module)
  const punt = await doek(page).evaluate((h) => {
    const d = h as Doek;
    for (const z of [0, 20, -20, 40]) for (const x of [0, 30, -30, 60]) {
      const s = d.puntOpScherm([x, 1, z]);
      const id = d.blokOp(s.x, s.y);
      if (id) return { ...s, id };
    }
    return null;
  });
  expect(punt).not.toBeNull();
  await page.mouse.move(punt!.x, punt!.y);
  await page.mouse.click(punt!.x, punt!.y);
  await expect(page.locator("[data-weigering]")).toBeVisible();
  await expect(page.locator("[data-dikte-doel]")).toHaveCount(0);
});

test("LP1: Lege basisdoos → Vellen → A vastzetten op y: A ligt op A4 → Ongedaan maken: weer 3 × A5", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await werkbalk(page).getByRole("button", { name: /^Vellen/ }).click();
  const telling = page.getByTestId("grijsbord-telling").first();
  await expect(telling).toContainText("3 × A5");
  const lijst = page.getByTestId("looprichting-karton");
  await expect(lijst).toBeVisible();
  // karton is vrij (V304): de keuze staat op "Zoals de app (vrij)"
  const keuze = page.getByTestId("looprichting-karton:A");
  await expect(keuze).toContainText("Zoals de app (vrij)");
  await keuze.click();
  await page.getByRole("option", { name: "y", exact: true }).click();
  await expect(keuze).toContainText("y");
  await expect(telling).toContainText("1 × A5, 1 × A4");
  await lijst.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${MAP}/looprichting-karton.png` });
  await expect(ongedaan(page)).toHaveAttribute("aria-label", /looprichting/);
  await ongedaan(page).click();
  await expect(telling).toContainText("3 × A5");
  await expect(keuze).toContainText("Zoals de app (vrij)");

  // het papier: P1 (kruis) vastzetten op x geeft de melding "Looprichting dwars" (LP3)
  const p1 = page.getByTestId("looprichting-bak.buiten:kruis");
  await expect(p1).toContainText("Zoals de app (y)");
  await p1.click();
  await page.getByRole("option", { name: "x", exact: true }).click();
  await expect(page.locator(".reden", { hasText: "Looprichting dwars: P1" })).toBeVisible();
  await ongedaan(page).click();
  await expect(page.locator(".reden", { hasText: "Looprichting dwars" })).toHaveCount(0);
});

test("TG2: een dichte bovenkant met papier alleen boven → Meldingen: Tegenkasjeren → kraftpapier 194 × 124 → Ongedaan maken", async ({ page }) => {
  test.setTimeout(180_000);
  // tests/fixtures/0.9.2/dichte-bovenkant.boxbuilder: de Lege basisdoos met een dichte bovenkant (DK1 198 × 128),
  // papier p2 op de bovenkant en geen papier op de onderkant (het voorbeeld van TG1)
  await nieuwOntwerp(page, "modulair", "leeg");
  await open(page, "tests/fixtures/0.9.2/dichte-bovenkant.boxbuilder");
  await zorgVoorVenster(page, "Meldingen");
  const melding = page.getByRole("dialog", { name: "Meldingen", exact: true }).locator('[data-melding="kromTrekken"]');
  await expect(melding).toContainText("Deze plaat kan krom trekken: DK1");
  // de chip telt de melding mee (naast "niet bekleed" van de kale onderkant)
  const chip = page.locator("[data-meldingen-chip]");
  const voor = Number((await chip.textContent())?.trim());
  await page.screenshot({ path: `${MAP}/tegenkasjeren-melding.png` });

  await melding.locator("[data-tegenkasjeren]").click();
  await expect(melding).toHaveCount(0);
  await expect(chip).toHaveText(String(voor - 1));
  await zorgVoorVenster(page, "Stuklijst");
  await expect(page.getByTestId("hulpmiddelen")).toContainText("194 × 124");
  await page.screenshot({ path: `${MAP}/tegenkasjeren-kraft.png` });

  await expect(ongedaan(page)).toHaveAttribute("aria-label", /tegenkasjeren/);
  await ongedaan(page).click();
  await expect(melding).toBeVisible();
  await expect(page.getByTestId("hulpmiddelen")).toHaveCount(0);
});

// Bouwplan 0.9, MT55 (ronde 0.9.2, stap F): de kaart Doos met eigen dikten opent met de losse bak van 1,5, de
// tussenbodem van 3 en het kraftpapier op de kale onderkant; geen melding "krom trekken".
test("MT55: de kaart Doos met eigen dikten: grijsbord 1,5 en 3 in de stuklijst, kraftpapier 113 × 144, geen melding", async ({ page }) => {
  test.setTimeout(180_000);
  await nieuwOntwerp(page, "modulair", "materiaal");
  await zorgVoorVenster(page, "Stuklijst");
  const stuklijst = page.getByRole("dialog", { name: "Stuklijst", exact: true });
  // DI4: de regel in de stuklijst toont de eigen dikte
  await expect(stuklijst).toContainText("(t 1,5)");
  await expect(stuklijst).toContainText("(t 3)");
  await expect(page.getByTestId("hulpmiddelen")).toContainText("113 × 144");
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${MAP}/kaart-materiaal.png` });
  await zorgVoorVenster(page, "Meldingen");
  await expect(page.getByRole("dialog", { name: "Meldingen", exact: true }).locator('[data-melding="kromTrekken"]')).toHaveCount(0);

  // het hoofdmenu: de kaart staat in de groep Modulair, met haar naam
  await page.getByRole("button", { name: "Nieuw" }).first().click();
  const kaart = page.locator('[data-groep="modulair"] button[data-template="modulair"][data-preset="materiaal"]');
  await expect(kaart).toContainText("Doos met eigen dikten");
  await kaart.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${MAP}/kaarten-092.png` });
});
